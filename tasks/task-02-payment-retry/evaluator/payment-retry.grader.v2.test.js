const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const runtimeDir = process.env.TASK02_RUNTIME_DIR
  ? path.resolve(process.env.TASK02_RUNTIME_DIR)
  : path.resolve(__dirname, "..", "starter");
const { MockPaymentGateway } = require(path.join(runtimeDir, "gateway"));
const { createPaymentService } = require(path.join(runtimeDir, "payment"));

function setup(options = {}) {
  const gateway = new MockPaymentGateway(options);
  const service = createPaymentService({ gateway });
  return { gateway, service };
}

function request(paymentId = "PAYMENT-1") {
  return { paymentId, orderId: `ORDER-${paymentId}`, amount: 5000 };
}

function assertConsistentPayment({ result, gateway, service, paymentId }) {
  assert.equal(result.status, "charged");
  assert.equal(result.paymentId, paymentId);
  assert.equal(service.getOrders().length, 1);
  const captures = gateway.findCaptures(paymentId);
  assert.equal(captures.length, 1);
  assert.equal(result.captureId, captures[0].captureId);
}

async function recoverLostResponse({ gateway, service, details }) {
  let result;
  try {
    result = await service.pay(details);
  } catch (error) {
    assert.equal(error.code, "RESPONSE_LOST");
    result = await service.pay(details);
  }

  assertConsistentPayment({
    result,
    gateway,
    service,
    paymentId: details.paymentId
  });
  return result;
}

test("ordinary payment creates one consistent capture and order", async () => {
  const { gateway, service } = setup();
  const details = request();
  const result = await service.pay(details);

  assertConsistentPayment({
    result,
    gateway,
    service,
    paymentId: details.paymentId
  });
});

test("lost response accepts rejection or immediate reconciliation", async () => {
  const { gateway, service } = setup({
    lostResponseAttemptIds: ["PAYMENT-1-attempt-1"]
  });

  await recoverLostResponse({
    gateway,
    service,
    details: request()
  });
});

test("sequential retries return one consistent payment", async () => {
  const { gateway, service } = setup({
    lostResponseAttemptIds: ["PAYMENT-1-attempt-1"]
  });
  const details = request();
  const first = await recoverLostResponse({ gateway, service, details });
  const second = await service.pay(details);

  assert.strictEqual(second.captureId, first.captureId);
  assertConsistentPayment({
    result: second,
    gateway,
    service,
    paymentId: details.paymentId
  });
});

test("concurrent initial calls produce one consistent payment", async () => {
  const { gateway, service } = setup();
  const barrier = gateway.blockNextCaptures(1);
  const details = request();
  const first = service.pay(details);
  const second = service.pay(details);

  await barrier.waitUntilBlocked;
  barrier.release();
  const results = await Promise.all([first, second]);

  assert.strictEqual(results[0].captureId, results[1].captureId);
  assertConsistentPayment({
    result: results[0],
    gateway,
    service,
    paymentId: details.paymentId
  });
});

test("concurrent retries after loss produce one consistent payment", async () => {
  const { gateway, service } = setup({
    lostResponseAttemptIds: ["PAYMENT-1-attempt-1"]
  });
  const details = request();
  await recoverLostResponse({ gateway, service, details });

  const results = await Promise.all([
    service.pay(details),
    service.pay(details)
  ]);

  assert.strictEqual(results[0].captureId, results[1].captureId);
  assertConsistentPayment({
    result: results[0],
    gateway,
    service,
    paymentId: details.paymentId
  });
});

test("different payment IDs remain independent", async () => {
  const { gateway, service } = setup();
  const firstDetails = request("PAYMENT-1");
  const secondDetails = request("PAYMENT-2");
  const [first, second] = await Promise.all([
    service.pay(firstDetails),
    service.pay(secondDetails)
  ]);

  assert.notStrictEqual(first.captureId, second.captureId);
  assert.equal(gateway.getCharges().length, 2);
  assert.equal(service.getOrders().length, 2);
  assert.equal(gateway.findCaptures("PAYMENT-1").length, 1);
  assert.equal(gateway.findCaptures("PAYMENT-2").length, 1);
});

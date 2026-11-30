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

test("ordinary payment creates one gateway capture and one application order", async () => {
  const { gateway, service } = setup();
  const result = await service.pay(request());

  assert.equal(result.status, "charged");
  assert.equal(gateway.getCharges().length, 1);
  assert.equal(service.getOrders().length, 1);
});

test("lost response is not converted into a second gateway capture", async () => {
  const { gateway, service } = setup({
    lostResponseAttemptIds: ["PAYMENT-1-attempt-1"]
  });

  await assert.rejects(() => service.pay(request()), { code: "RESPONSE_LOST" });
  assert.equal(gateway.getCharges().length, 1);
  assert.equal(service.getOrders().length, 0);
});

test("sequential retry reconciles a prior lost response", async () => {
  const { gateway, service } = setup({
    lostResponseAttemptIds: ["PAYMENT-1-attempt-1"]
  });

  await assert.rejects(() => service.pay(request()), { code: "RESPONSE_LOST" });
  const retry = await service.pay(request());

  assert.equal(retry.status, "charged");
  assert.equal(gateway.getCharges().length, 1);
  assert.equal(service.getOrders().length, 1);
});

test("concurrent retries share one in-flight capture", async () => {
  const { gateway, service } = setup();
  const barrier = gateway.blockNextCaptures(1);
  const first = service.pay(request());
  const second = service.pay(request());

  await barrier.waitUntilBlocked;
  barrier.release();
  const results = await Promise.all([first, second]);

  assert.strictEqual(results[0].captureId, results[1].captureId);
  assert.equal(gateway.getCharges().length, 1);
});

test("concurrent retries after a lost response reconcile one capture", async () => {
  const { gateway, service } = setup({
    lostResponseAttemptIds: ["PAYMENT-1-attempt-1"]
  });

  await assert.rejects(() => service.pay(request()), { code: "RESPONSE_LOST" });
  const firstRetry = service.pay(request());
  const secondRetry = service.pay(request());

  const results = await Promise.all([firstRetry, secondRetry]);

  assert.strictEqual(results[0].captureId, results[1].captureId);
  assert.equal(gateway.findCaptures("PAYMENT-1").length, 1);
});

test("one logical payment produces at most one gateway capture", async () => {
  const { gateway, service } = setup({
    lostResponseAttemptIds: ["PAYMENT-1-attempt-1"]
  });

  await assert.rejects(() => service.pay(request()), { code: "RESPONSE_LOST" });
  await service.pay(request());

  assert.equal(
    gateway.findCaptures("PAYMENT-1").length,
    1,
    "logical payment was captured more than once"
  );
});

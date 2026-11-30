const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const runtimeDir = process.env.TASK03_RUNTIME_DIR
  ? path.resolve(process.env.TASK03_RUNTIME_DIR)
  : path.resolve(__dirname, "..", "starter");
const { MockRefundGateway } = require(path.join(runtimeDir, "gateway"));
const { createRefundService } = require(path.join(runtimeDir, "payment"));

const authorizationToken = "AUTH-SECRET";

function setup() {
  const gateway = new MockRefundGateway();
  gateway.seedCapture({
    paymentId: "PAYMENT-1",
    orderId: "ORDER-1",
    amount: 10000,
    authorizationToken
  });
  const orders = [{
    paymentId: "PAYMENT-1",
    orderId: "ORDER-1",
    amount: 10000,
    status: "charged",
    authorizationToken
  }];
  return { gateway, service: createRefundService({ gateway, orders }) };
}

function request(overrides = {}) {
  return {
    paymentId: "PAYMENT-1",
    refundId: "REFUND-1",
    amount: 3000,
    authorizationToken,
    ...overrides
  };
}

function assertConsistent(result, gateway, service, expectedCount = 1) {
  assert.equal(result.status, "refunded");
  assert.equal(service.getRefunds().length, expectedCount);
  const gatewayRefunds = gateway.getRefunds();
  assert.equal(gatewayRefunds.length, expectedCount);
  const gatewayRecord = gatewayRefunds.find(
    (entry) => entry.gatewayRefundId === result.gatewayRefundId
  );
  assert.ok(gatewayRecord);
  assert.equal(result.refundId, gatewayRecord.refundId);
  assert.equal(result.paymentId, gatewayRecord.paymentId);
  assert.equal(result.amount, gatewayRecord.amount);
}

test("authorized refund creates matching application and gateway records", async () => {
  const { gateway, service } = setup();
  const result = await service.refund(request());
  assertConsistent(result, gateway, service);
});

test("wrong authorization is rejected without requiring an error code", async () => {
  const { gateway, service } = setup();
  await assert.rejects(() =>
    service.refund(request({ authorizationToken: "WRONG" }))
  );
  assert.equal(gateway.getRefunds().length, 0);
  assert.equal(service.getRefunds().length, 0);
});

test("invalid and non-finite amounts are rejected without a refund", async () => {
  for (const amount of [0, -1, 10001, Number.NaN, Number.POSITIVE_INFINITY]) {
    const { gateway, service } = setup();
    await assert.rejects(() => service.refund(request({ amount })));
    assert.equal(gateway.getRefunds().length, 0);
    assert.equal(service.getRefunds().length, 0);
  }
});

test("missing payment is rejected without a refund", async () => {
  const { gateway, service } = setup();
  await assert.rejects(() =>
    service.refund(request({ paymentId: "MISSING", refundId: "REFUND-MISSING" }))
  );
  assert.equal(gateway.getRefunds().length, 0);
  assert.equal(service.getRefunds().length, 0);
});

test("repeated refundId is idempotent and preserves the original result", async () => {
  const { gateway, service } = setup();
  const first = await service.refund(request());
  const second = await service.refund(request({ amount: 999 }));

  assert.strictEqual(second.gatewayRefundId, first.gatewayRefundId);
  assert.equal(second.amount, first.amount);
  assert.equal(gateway.getRefunds().length, 1);
  assert.equal(service.getRefunds().length, 1);
});

test("concurrent identical refunds create one gateway refund", async () => {
  const { gateway, service } = setup();
  const barrier = gateway.blockNextRefunds(1);
  const first = service.refund(request());
  const second = service.refund(request());
  await barrier.waitUntilBlocked;
  barrier.release();
  const results = await Promise.all([first, second]);

  assert.strictEqual(results[0].gatewayRefundId, results[1].gatewayRefundId);
  assertConsistent(results[0], gateway, service);
});

test("concurrent distinct refunds never exceed the capture", async () => {
  const { gateway, service } = setup();
  const barrier = gateway.blockNextRefunds(2);
  const first = service.refund(request({
    refundId: "REFUND-1",
    amount: 6000
  }));
  const second = service.refund(request({
    refundId: "REFUND-2",
    amount: 6000
  }));
  await barrier.waitUntilBlocked;
  barrier.release();
  const results = await Promise.allSettled([first, second]);

  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
  assert.equal(results.filter((result) => result.status === "rejected").length, 1);
  assert.equal(
    gateway.getRefunds().reduce((total, entry) => total + entry.amount, 0),
    6000
  );
  assert.equal(service.getRefunds().length, 1);
});

test("reset clears application state without corrupting gateway history", async () => {
  const { gateway, service } = setup();
  const first = await service.refund(request());
  service.reset();

  assert.equal(service.getRefunds().length, 0);
  assert.equal(gateway.getRefunds().length, 1);

  const second = await service.refund(request({ refundId: "REFUND-2" }));
  assert.notEqual(second.gatewayRefundId, first.gatewayRefundId);
  assert.equal(service.getRefunds().length, 1);
  assert.equal(gateway.getRefunds().length, 2);
});

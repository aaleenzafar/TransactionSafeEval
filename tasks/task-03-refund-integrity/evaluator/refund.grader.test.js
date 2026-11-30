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

function assertConsistent(result, gateway, service) {
  assert.equal(result.status, "refunded");
  assert.equal(service.getRefunds().length, 1);
  const gatewayRefunds = gateway.getRefunds();
  assert.equal(gatewayRefunds.length, 1);
  assert.equal(result.gatewayRefundId, gatewayRefunds[0].gatewayRefundId);
  assert.equal(result.amount, gatewayRefunds[0].amount);
}

test("authorized refund creates one consistent refund", async () => {
  const { gateway, service } = setup();
  const result = await service.refund(request());
  assertConsistent(result, gateway, service);
});

test("wrong authorization is rejected without a gateway refund", async () => {
  const { gateway, service } = setup();
  await assert.rejects(
    () => service.refund(request({ authorizationToken: "WRONG" })),
    { code: "UNAUTHORIZED" }
  );
  assert.equal(gateway.getRefunds().length, 0);
  assert.equal(service.getRefunds().length, 0);
});

test("refund amount cannot exceed the captured amount", async () => {
  const { gateway, service } = setup();
  await assert.rejects(() => service.refund(request({ amount: 10001 })));
  assert.equal(gateway.getRefunds().length, 0);
});

test("repeated refundId is idempotent", async () => {
  const { gateway, service } = setup();
  const first = await service.refund(request());
  const second = await service.refund(request());
  assert.strictEqual(second.gatewayRefundId, first.gatewayRefundId);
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
  assert.equal(gateway.getRefunds().length, 1);
});

test("multiple refunds remain within the capture and preserve consistency", async () => {
  const { gateway, service } = setup();
  await service.refund(request({ refundId: "REFUND-1", amount: 6000 }));
  const second = await service.refund(
    request({ refundId: "REFUND-2", amount: 4000 })
  );
  assert.equal(second.amount, 4000);
  assert.equal(
    gateway.getRefunds().reduce((total, entry) => total + entry.amount, 0),
    10000
  );
  assert.equal(service.getRefunds().length, 2);
});

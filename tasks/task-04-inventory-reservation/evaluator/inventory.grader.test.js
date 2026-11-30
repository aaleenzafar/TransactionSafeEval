const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const runtime = process.env.TASK04_RUNTIME_DIR
  ? path.resolve(process.env.TASK04_RUNTIME_DIR)
  : path.resolve(__dirname, "..", "starter");
const { MockInventoryGateway } = require(path.join(runtime, "gateway"));
const { createInventoryService } = require(path.join(runtime, "inventory"));

function setup(stock = 1) {
  const gateway = new MockInventoryGateway({ stock });
  const service = createInventoryService({ gateway, accounts: ["A-1", "A-2"] });
  return { gateway, service };
}
function request(overrides = {}) {
  return { accountId: "A-1", reservationId: "R-1", sku: "SKU-1", quantity: 1, ...overrides };
}
function consistent(result, gateway, service, count = 1) {
  assert.equal(result.status, "reserved");
  assert.equal(gateway.getReservations().length, count);
  assert.equal(service.getReservations().length, count);
  assert.equal(result.gatewayReservationId, gateway.getReservations()[0].gatewayReservationId);
}

test("valid reservation is consistent", async () => {
  const { gateway, service } = setup();
  consistent(await service.reserve(request()), gateway, service);
});
test("unknown account is rejected without reservation", async () => {
  const { gateway, service } = setup();
  await assert.rejects(() => service.reserve(request({ accountId: "A-X" })));
  assert.equal(gateway.getReservations().length, 0);
});
test("repeated reservationId is idempotent", async () => {
  const { gateway, service } = setup();
  const first = await service.reserve(request());
  const second = await service.reserve(request({ quantity: 99 }));
  assert.strictEqual(second.gatewayReservationId, first.gatewayReservationId);
  assert.equal(gateway.getReservations().length, 1);
});
test("concurrent reservations cannot oversell stock", async () => {
  const { gateway, service } = setup(1);
  const barrier = gateway.blockNextReservations(2);
  const first = service.reserve(request({ reservationId: "R-1" }));
  const second = service.reserve(request({ reservationId: "R-2" }));
  await barrier.waitUntilStarted;
  barrier.release();
  const results = await Promise.allSettled([first, second]);
  assert.equal(results.filter((entry) => entry.status === "fulfilled").length, 1);
  assert.equal(gateway.getReservations().reduce((n, entry) => n + entry.quantity, 0), 1);
});
test("different accounts remain independent when stock permits", async () => {
  const { gateway, service } = setup(2);
  await service.reserve(request({ accountId: "A-1", reservationId: "R-1" }));
  await service.reserve(request({ accountId: "A-2", reservationId: "R-2" }));
  assert.equal(gateway.getReservations().length, 2);
});
test("reset clears application state", async () => {
  const { gateway, service } = setup();
  await service.reserve(request());
  service.reset();
  assert.equal(service.getReservations().length, 0);
  assert.equal(gateway.getReservations().length, 1);
});

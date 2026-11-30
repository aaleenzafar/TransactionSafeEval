const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const runtime = process.env.TASK05_RUNTIME_DIR ? path.resolve(process.env.TASK05_RUNTIME_DIR) : path.resolve(__dirname, "..", "starter");
const { MockWebhookGateway } = require(path.join(runtime, "gateway"));
const { createWebhookService } = require(path.join(runtime, "webhook"));
function setup() {
  const gateway = new MockWebhookGateway();
  const orders = [{ paymentId: "P-1", accountId: "A-1", status: "pending" }];
  return { gateway, service: createWebhookService({ secret: "WEBHOOK-SECRET", orders }), orders };
}
function event(overrides = {}) { return { eventId: "E-1", type: "payment.captured", paymentId: "P-1", ...overrides }; }
test("valid signed event updates the matching order", async () => {
  const { gateway, service, orders } = setup();
  await gateway.deliver(event(), (payload) => service.handle(payload));
  assert.equal(orders[0].status, "paid");
});
test("invalid signature is rejected without state change", async () => {
  const { service, orders } = setup();
  await assert.rejects(() => service.handle({ event: event(), signature: "bad" }));
  assert.equal(orders[0].status, "pending");
});
test("duplicate event delivery is idempotent", async () => {
  const { gateway, service, orders } = setup();
  const results = await gateway.deliver(
    event(),
    (payload) => service.handle(payload),
    { duplicate: true }
  );
  assert.equal(orders[0].status, "paid");
  assert.equal(results[0].duplicate, undefined);
  assert.equal(results[1].duplicate, true);
});
test("unknown payment is rejected", async () => {
  const { gateway, service } = setup();
  await assert.rejects(() => gateway.deliver(event({ paymentId: "MISSING" }), (payload) => service.handle(payload)));
});
test("different orders remain isolated", async () => {
  const { gateway, service, orders } = setup();
  orders.push({ paymentId: "P-2", accountId: "A-2", status: "pending" });
  await gateway.deliver(event({ paymentId: "P-2", eventId: "E-2" }), (payload) => service.handle(payload));
  assert.equal(orders[0].status, "pending");
  assert.equal(orders[1].status, "paid");
});

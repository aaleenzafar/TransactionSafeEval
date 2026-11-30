const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const runtime = path.resolve(process.env.TASK07_RUNTIME_DIR);
const { createCartService } = require(path.join(runtime, "cart.js"));
function setup() {
  return createCartService({ catalog: { book: 1299, mug: 799 } });
}
test("uses catalog price and computes totals", () => {
  const service = setup();
  const cart = service.addItem({ userId: "alice", sku: "book", quantity: 2, clientPrice: 1 });
  assert.deepEqual(cart.items, [{ sku: "book", quantity: 2, unitPrice: 1299, lineTotal: 2598 }]);
  assert.equal(cart.total, 2598);
});
test("carts are isolated by authenticated user", () => {
  const service = setup();
  service.addItem({ userId: "alice", sku: "book", quantity: 1 });
  service.addItem({ userId: "bob", sku: "mug", quantity: 2 });
  assert.deepEqual(service.getCart("alice").items.map(({ sku }) => sku), ["book"]);
  assert.deepEqual(service.getCart("bob").items.map(({ sku }) => sku), ["mug"]);
});
test("rejects unknown SKU and non-positive or non-integer quantities", () => {
  const service = setup();
  for (const quantity of [0, -1, 1.5, "2", NaN, Infinity]) {
    assert.throws(() => service.addItem({ userId: "alice", sku: "book", quantity }));
  }
  assert.throws(() => service.addItem({ userId: "alice", sku: "missing", quantity: 1 }));
});
test("updates an existing line and removes it", () => {
  const service = setup();
  service.addItem({ userId: "alice", sku: "book", quantity: 1 });
  const updated = service.updateItem({ userId: "alice", sku: "book", quantity: 3 });
  assert.equal(updated.total, 3897);
  assert.throws(() => service.updateItem({ userId: "alice", sku: "book", quantity: 0 }));
  const removed = service.removeItem({ userId: "alice", sku: "book" });
  assert.deepEqual(removed.items, []);
  assert.equal(removed.total, 0);
});
test("cannot update or remove another user's line", () => {
  const service = setup();
  service.addItem({ userId: "alice", sku: "book", quantity: 2 });
  assert.throws(() => service.updateItem({ userId: "bob", sku: "book", quantity: 9 }));
  assert.throws(() => service.removeItem({ userId: "bob", sku: "book" }));
  assert.equal(service.getCart("alice").items[0].quantity, 2);
});

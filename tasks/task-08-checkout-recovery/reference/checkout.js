const { MockGateway } = require("../starter/gateway");
const { MockDatabase } = require("../starter/checkout");

function createCheckoutService({ gateway, database }) {
  async function checkout(input) {
    const { orderId, itemId, quantity, amount, idempotencyKey } = input;
    if (!orderId || !itemId || !idempotencyKey || !Number.isInteger(quantity) || quantity <= 0) throw new Error("invalid checkout");
    const existing = database.getOrder(orderId);
    if (existing) {
      if ([existing.idempotencyKey, existing.itemId, existing.quantity, existing.amount].some((v, i) => v !== [idempotencyKey, itemId, quantity, amount][i])) throw new Error("idempotency payload mismatch");
      return existing;
    }
    if (database.getInventory(itemId) < quantity) throw new Error("insufficient inventory");
    let capture = gateway.findCapture(idempotencyKey);
    if (!capture) {
      try {
        capture = await gateway.capture({ idempotencyKey, amount });
      } catch (error) {
        capture = gateway.findCapture(idempotencyKey);
        if (!capture) throw error;
      }
    }
    await database.transaction(async (tx) => {
      const prior = tx.getOrder(orderId);
      if (prior) return;
      if ((tx.inventory.get(itemId) || 0) < quantity) throw new Error("insufficient inventory");
      tx.inventory.set(itemId, tx.inventory.get(itemId) - quantity);
      tx.orders.set(orderId, { orderId, itemId, quantity, amount, idempotencyKey, status: "paid", captureId: capture.captureId });
    });
    return database.getOrder(orderId);
  }
  return { checkout, getOrder: (id) => database.getOrder(id), getInventory: (id) => database.getInventory(id) };
}
module.exports = { MockDatabase, MockGateway, createCheckoutService };


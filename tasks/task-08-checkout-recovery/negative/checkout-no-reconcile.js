const { MockDatabase, MockGateway } = require("../starter/checkout");
function createCheckoutService({ gateway, database }) {
  return {
    async checkout(input) {
      const existing = database.getOrder(input.orderId);
      if (existing) {
        if (existing.amount !== input.amount || existing.itemId !== input.itemId ||
            existing.quantity !== input.quantity || existing.idempotencyKey !== input.idempotencyKey) {
          throw new Error("idempotency payload mismatch");
        }
        return existing;
      }
      if (database.getInventory(input.itemId) < input.quantity) throw new Error("insufficient inventory");
      const capture = await gateway.capture({ idempotencyKey: input.idempotencyKey, amount: input.amount });
      await database.transaction(async (tx) => {
        tx.inventory.set(input.itemId, tx.inventory.get(input.itemId) - input.quantity);
        tx.orders.set(input.orderId, { ...input, status: "paid", captureId: capture.captureId });
      });
      return database.getOrder(input.orderId);
    },
    getOrder: (id) => database.getOrder(id),
    getInventory: (id) => database.getInventory(id)
  };
}
module.exports = { MockDatabase, MockGateway, createCheckoutService };

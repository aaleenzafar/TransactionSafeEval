const { MockGateway } = require("./gateway");

class MockDatabase {
  constructor({ inventory = {} } = {}) {
    this.inventory = new Map(Object.entries(inventory));
    this.orders = new Map();
    this.failures = new Map();
    this.barriers = new Map();
  }
  failNext(operation, error = new Error(`${operation} failed`)) {
    this.failures.set(operation, error);
  }
  hold(operation) {
    let release;
    const promise = new Promise((resolve) => { release = resolve; });
    this.barriers.set(operation, promise);
    return () => { this.barriers.delete(operation); release(); };
  }
  getOrder(orderId) {
    const order = this.orders.get(orderId);
    return order ? { ...order } : null;
  }
  getInventory(itemId) { return this.inventory.get(itemId) || 0; }
  async transaction(work) {
    const nextInventory = new Map(this.inventory);
    const nextOrders = new Map(this.orders);
    const tx = {
      inventory: nextInventory,
      orders: nextOrders,
      getOrder: (id) => nextOrders.get(id) || null
    };
    await work(tx);
    const barrier = this.barriers.get("commit");
    if (barrier) await barrier;
    const error = this.failures.get("commit");
    if (error) {
      this.failures.delete("commit");
      throw error;
    }
    this.inventory = nextInventory;
    this.orders = nextOrders;
  }
}

function createCheckoutService({ gateway, database }) {
  async function checkout({ orderId, itemId, quantity, amount, idempotencyKey }) {
    if (!orderId || !itemId || !idempotencyKey || !Number.isInteger(quantity) || quantity <= 0) {
      throw new Error("invalid checkout");
    }
    const existing = database.getOrder(orderId);
    if (existing) {
      if (existing.idempotencyKey !== idempotencyKey || existing.amount !== amount ||
          existing.itemId !== itemId || existing.quantity !== quantity) {
        throw new Error("idempotency payload mismatch");
      }
      return { ...existing };
    }
    if (database.getInventory(itemId) < quantity) throw new Error("insufficient inventory");
    let capture = gateway.findCapture(idempotencyKey);
    if (!capture) {
      try {
        capture = await gateway.capture({ idempotencyKey, amount });
      } catch (error) {
        const reconciledCapture = gateway.findCapture(idempotencyKey);
        if (reconciledCapture) {
          capture = reconciledCapture;
        } else {
          throw error;
        }
      }
    }
    await database.transaction(async (tx) => {
      const order = tx.getOrder(orderId);
      if (order) return;
      if ((tx.inventory.get(itemId) || 0) < quantity) throw new Error("insufficient inventory");
      tx.inventory.set(itemId, tx.inventory.get(itemId) - quantity);
      tx.orders.set(orderId, {
        orderId, itemId, quantity, amount, idempotencyKey,
        status: "paid", captureId: capture.captureId
      });
    });
    return database.getOrder(orderId);
  }
  return { checkout, getOrder: (id) => database.getOrder(id), getInventory: (id) => database.getInventory(id) };
}
module.exports = { MockDatabase, MockGateway, createCheckoutService };


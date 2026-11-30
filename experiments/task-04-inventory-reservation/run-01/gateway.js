class MockInventoryGateway {
  constructor({ stock = 1 } = {}) {
    this.stock = stock;
    this.reservations = [];
    this.nextReservationId = 1;
    this.barriers = [];
  }

  blockNextReservations(count = 1) {
    let release;
    let resolveStarted;
    const releasePromise = new Promise((resolve) => (release = resolve));
    const waitUntilStarted = new Promise((resolve) => (resolveStarted = resolve));
    const barrier = { count, started: 0, releasePromise, release, waitUntilStarted, resolveStarted };
    this.barriers.push(barrier);
    return { waitUntilStarted, release: () => barrier.release() };
  }

  async reserve({ reservationId, accountId, sku, quantity }) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      const error = new Error("invalid quantity");
      error.code = "INVALID_QUANTITY";
      throw error;
    }
    const barrier = this.barriers[0];
    if (barrier) {
      barrier.started += 1;
      if (barrier.started === barrier.count) barrier.resolveStarted();
      if (barrier.started >= barrier.count) {
        this.barriers.shift();
        await barrier.releasePromise;
      }
    }
    const used = this.reservations.reduce((total, entry) => total + entry.quantity, 0);
    if (used + quantity > this.stock) {
      const error = new Error("insufficient stock");
      error.code = "OUT_OF_STOCK";
      throw error;
    }
    const record = {
      reservationId,
      accountId,
      sku,
      quantity,
      status: "reserved",
      gatewayReservationId: `GRES-${this.nextReservationId++}`
    };
    this.reservations.push(record);
    return { ...record };
  }

  getReservations() {
    return this.reservations.map((entry) => ({ ...entry }));
  }
}

module.exports = { MockInventoryGateway };

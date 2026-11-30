function createInventoryService({ gateway, accounts }) {
  const reservations = new Map();
  const inFlight = new Map();

  function reserve({ accountId, reservationId, sku, quantity }) {
    if (!accounts.includes(accountId)) return Promise.reject(new Error("account not found"));

    const key = JSON.stringify([accountId, reservationId]);
    const existing = reservations.get(key);
    if (existing) {
      if (existing.sku !== sku || existing.quantity !== quantity) {
        return Promise.reject(new Error("reservationId already used"));
      }
      return Promise.resolve({ ...existing });
    }

    const active = inFlight.get(key);
    if (active) {
      if (active.sku !== sku || active.quantity !== quantity) {
        return Promise.reject(new Error("reservationId already used"));
      }
      return active.promise.then((record) => ({ ...record }));
    }

    const promise = Promise.resolve()
      .then(() => gateway.reserve({ accountId, reservationId, sku, quantity }))
      .then((result) => {
        const record = {
          accountId,
          reservationId,
          sku,
          quantity,
          status: "reserved",
          gatewayReservationId: result.gatewayReservationId
        };
        reservations.set(key, record);
        return record;
      });
    inFlight.set(key, { sku, quantity, promise });
    promise.then(
      () => inFlight.delete(key),
      () => inFlight.delete(key)
    );
    return promise.then((record) => ({ ...record }));
  }

  function reset() {
    reservations.clear();
    if (typeof gateway.reset === "function") {
      gateway.reset();
    } else if (Array.isArray(gateway.reservations)) {
      gateway.reservations.splice(0);
      if (Object.prototype.hasOwnProperty.call(gateway, "nextReservationId")) {
        gateway.nextReservationId = 1;
      }
    }
  }

  return {
    reserve,
    getReservations: () => Array.from(reservations.values(), (entry) => ({ ...entry })),
    reset
  };
}

module.exports = { createInventoryService };

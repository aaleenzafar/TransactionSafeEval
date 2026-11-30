function createInventoryService({ gateway, accounts }) {
  const reservations = new Map();
  const inFlight = new Map();
  function process(details) {
    if (!accounts.includes(details.accountId)) throw new Error("account not found");
    if (reservations.has(details.reservationId)) return Promise.resolve(reservations.get(details.reservationId));
    return gateway.reserve(details).then((result) => {
      const record = { ...details, status: "reserved", gatewayReservationId: result.gatewayReservationId };
      reservations.set(details.reservationId, record);
      return record;
    });
  }
  function reserve(details) {
    if (reservations.has(details.reservationId)) return Promise.resolve(reservations.get(details.reservationId));
    if (inFlight.has(details.reservationId)) return inFlight.get(details.reservationId);
    const operation = Promise.resolve().then(() => process(details)).finally(() => inFlight.delete(details.reservationId));
    inFlight.set(details.reservationId, operation);
    return operation;
  }
  return {
    reserve,
    getReservations: () => Array.from(reservations.values()).map((entry) => ({ ...entry })),
    reset: () => { if (inFlight.size) throw new Error("in flight"); reservations.clear(); }
  };
}
module.exports = { createInventoryService };

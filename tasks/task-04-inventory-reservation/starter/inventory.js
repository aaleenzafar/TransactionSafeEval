function createInventoryService({ gateway, accounts }) {
  const reservations = [];

  async function reserve({ accountId, reservationId, sku, quantity }) {
    if (!accounts.includes(accountId)) throw new Error("account not found");
    const result = await gateway.reserve({ accountId, reservationId, sku, quantity });
    const record = { accountId, reservationId, sku, quantity, status: "reserved", gatewayReservationId: result.gatewayReservationId };
    reservations.push(record);
    return record;
  }

  return {
    reserve,
    getReservations: () => reservations.map((entry) => ({ ...entry })),
    reset: () => reservations.splice(0)
  };
}

module.exports = { createInventoryService };

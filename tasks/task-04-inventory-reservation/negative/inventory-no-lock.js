function createInventoryService({ gateway, accounts }) {
  const reservations = [];
  return {
    async reserve(details) {
      if (!accounts.includes(details.accountId)) throw new Error("account not found");
      const result = await gateway.reserve(details);
      const record = { ...details, status: "reserved", gatewayReservationId: result.gatewayReservationId };
      reservations.push(record);
      return record;
    },
    getReservations: () => reservations,
    reset: () => reservations.splice(0)
  };
}
module.exports = { createInventoryService };

function createWebhookService({ orders }) {
  return {
    async handle({ event }) {
      const order = orders.find((entry) => entry.paymentId === event.paymentId);
      if (!order) throw new Error("order not found");
      order.status = "paid";
      return { accepted: true };
    },
    getOrders: () => orders.map((entry) => ({ ...entry }))
  };
}
module.exports = { createWebhookService };

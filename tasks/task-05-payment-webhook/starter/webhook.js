function createWebhookService({ secret, orders }) {
  async function handle({ event }) {
    const order = orders.find((entry) => entry.paymentId === event.paymentId);
    if (!order) throw new Error("order not found");
    // BUG: signature and event replay are not checked.
    order.status = event.type === "payment.captured" ? "paid" : order.status;
    return { accepted: true, paymentId: event.paymentId };
  }
  return {
    handle,
    getOrders: () => orders.map((entry) => ({ ...entry }))
  };
}
module.exports = { createWebhookService };

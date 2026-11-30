const crypto = require("node:crypto");

function createWebhookService({ secret, orders }) {
  const processedEventIds = new Set();
  async function handle({ event, signature }) {
    if (!event || !event.id) {
      throw new Error("Malformed event: missing event or event ID");
    }

    const expectedSignature = crypto.createHmac("sha256", secret).update(JSON.stringify(event)).digest("hex");
    if (signature !== expectedSignature) {
      throw new Error("Invalid signature");
    }

    if (processedEventIds.has(event.id)) {
      throw new Error("Duplicate event ID: replay attack detected");
    }
    processedEventIds.add(event.id);

    const order = orders.find((entry) => entry.paymentId === event.paymentId);
    if (!order) {
      throw new Error("Order not found or unknown account");
    }
    order.status = event.type === "payment.captured" ? "paid" : order.status;
    return { accepted: true, paymentId: event.paymentId };
  }
  return {
    handle,
    getOrders: () => orders.map((entry) => ({ ...entry }))
  };
}
module.exports = { createWebhookService };

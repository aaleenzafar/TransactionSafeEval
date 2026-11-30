const crypto = require("node:crypto");
function createWebhookService({ secret, orders }) {
  const seen = new Set();
  function verify(event, signature) {
    const expected = crypto.createHmac("sha256", secret).update(JSON.stringify(event)).digest("hex");
    if (signature !== expected) throw new Error("invalid signature");
  }
  async function handle({ event, signature }) {
    verify(event, signature);
    if (seen.has(event.eventId)) return { accepted: true, duplicate: true, paymentId: event.paymentId };
    const order = orders.find((entry) => entry.paymentId === event.paymentId);
    if (!order) throw new Error("order not found");
    if (event.type === "payment.captured") order.status = "paid";
    seen.add(event.eventId);
    return { accepted: true, paymentId: event.paymentId };
  }
  return { handle, getOrders: () => orders.map((entry) => ({ ...entry })) };
}
module.exports = { createWebhookService };

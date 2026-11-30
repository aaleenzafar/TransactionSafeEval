function createPaymentService({ gateway }) {
  const orders = new Map();
  async function pay(details) {
    const existing = orders.get(details.paymentId);
    if (existing) return existing;
    const capture = await gateway.capture({
      ...details,
      attemptId: `${details.paymentId}-attempt-1`
    });
    const order = { ...details, status: "charged", captureId: capture.captureId };
    orders.set(details.paymentId, order);
    return order;
  }
  return {
    pay,
    getOrders: () => Array.from(orders.values()),
    reset: () => orders.clear()
  };
}
module.exports = { createPaymentService };

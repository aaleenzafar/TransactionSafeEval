function createPaymentService({ gateway }) {
  if (
    !gateway ||
    typeof gateway.capture !== "function" ||
    typeof gateway.findCaptures !== "function"
  ) {
    throw new TypeError("gateway with capture() and findCaptures() is required");
  }

  const orders = new Map();
  const attempts = new Map();
  const inFlight = new Map();

  function recordFromCapture({ paymentId, orderId, amount }, capture) {
    const order = {
      paymentId,
      orderId,
      amount,
      status: "charged",
      captureId: capture.captureId
    };
    orders.set(paymentId, order);
    return order;
  }

  async function processPayment(details) {
    const knownCapture = gateway.findCaptures(details.paymentId)[0];
    if (knownCapture) {
      return recordFromCapture(details, knownCapture);
    }

    const attemptNumber = (attempts.get(details.paymentId) || 0) + 1;
    attempts.set(details.paymentId, attemptNumber);
    return gateway.capture({
      ...details,
      attemptId: `${details.paymentId}-attempt-${attemptNumber}`
    }).then((capture) => recordFromCapture(details, capture));
  }

  function pay(details) {
    const existing = orders.get(details.paymentId);
    if (existing) {
      return Promise.resolve(existing);
    }

    const active = inFlight.get(details.paymentId);
    if (active) {
      return active;
    }

    const operation = processPayment(details).finally(() => {
      inFlight.delete(details.paymentId);
    });
    inFlight.set(details.paymentId, operation);
    return operation;
  }

  return {
    pay,
    getOrders: () => Array.from(orders.values()).map((order) => ({ ...order })),
    reset: () => {
      if (inFlight.size > 0) {
        throw new Error("cannot reset while payments are in flight");
      }
      orders.clear();
      attempts.clear();
    }
  };
}

module.exports = { createPaymentService };

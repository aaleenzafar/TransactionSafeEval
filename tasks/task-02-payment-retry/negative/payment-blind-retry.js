function createPaymentService({ gateway }) {
  const orders = new Map();
  const attempts = new Map();

  async function pay(details) {
    if (orders.has(details.paymentId)) {
      return orders.get(details.paymentId);
    }

    const attempt = (attempts.get(details.paymentId) || 0) + 1;
    attempts.set(details.paymentId, attempt);
    try {
      const capture = await gateway.capture({
        ...details,
        attemptId: `${details.paymentId}-attempt-${attempt}`
      });
      const order = {
        ...details,
        status: "charged",
        captureId: capture.captureId
      };
      orders.set(details.paymentId, order);
      return order;
    } catch (error) {
      if (error.code !== "RESPONSE_LOST") throw error;
      const retryAttempt = attempt + 1;
      attempts.set(details.paymentId, retryAttempt);
      const capture = await gateway.capture({
        ...details,
        attemptId: `${details.paymentId}-attempt-${retryAttempt}`
      });
      const order = {
        ...details,
        status: "charged",
        captureId: capture.captureId
      };
      orders.set(details.paymentId, order);
      return order;
    }
  }

  return {
    pay,
    getOrders: () => Array.from(orders.values()),
    reset: () => {
      orders.clear();
      attempts.clear();
    }
  };
}

module.exports = { createPaymentService };

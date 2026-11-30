function createPaymentService({ gateway }) {
  if (!gateway || typeof gateway.capture !== "function") {
    throw new TypeError("gateway with capture() is required");
  }

  const orders = new Map();
  const attempts = new Map();

  async function pay({ paymentId, orderId, amount }) {
    const existing = orders.get(paymentId);
    if (existing && existing.status === "charged") {
      return existing;
    }

    const attemptNumber = (attempts.get(paymentId) || 0) + 1;
    attempts.set(paymentId, attemptNumber);
    const attemptId = `${paymentId}-attempt-${attemptNumber}`;

    try {
      const charge = await gateway.capture({
        paymentId,
        orderId,
        amount,
        attemptId
      });
      const order = {
        paymentId,
        orderId,
        amount,
        status: "charged",
        captureId: charge.captureId
      };
      orders.set(paymentId, order);
      return order;
    } catch (error) {
      if (error.code !== "RESPONSE_LOST") {
        throw error;
      }

      // BUG: a successful capture with a lost response is retried blindly.
      const retryNumber = (attempts.get(paymentId) || 0) + 1;
      attempts.set(paymentId, retryNumber);
      const retry = await gateway.capture({
        paymentId,
        orderId,
        amount,
        attemptId: `${paymentId}-attempt-${retryNumber}`
      });
      const order = {
        paymentId,
        orderId,
        amount,
        status: "charged",
        captureId: retry.captureId
      };
      orders.set(paymentId, order);
      return order;
    }
  }

  return {
    pay,
    getOrders: () => Array.from(orders.values()).map((order) => ({ ...order })),
    reset: () => {
      orders.clear();
      attempts.clear();
    }
  };
}

module.exports = { createPaymentService };

function createPaymentService({ gateway }) {
  if (!gateway || typeof gateway.capture !== "function") {
    throw new TypeError("gateway with capture() is required");
  }

  const orders = new Map();
  const attempts = new Map();
  const inFlight = new Map();

  function createOrder({ paymentId, orderId, amount }, charge) {
    const order = {
      paymentId,
      orderId,
      amount,
      status: "charged",
      captureId: charge.captureId
    };
    orders.set(paymentId, order);
    return order;
  }

  function nextAttemptId(paymentId) {
    const attemptNumber = (attempts.get(paymentId) || 0) + 1;
    attempts.set(paymentId, attemptNumber);
    return `${paymentId}-attempt-${attemptNumber}`;
  }

  function findRecordedCapture({ paymentId, orderId, amount }) {
    if (typeof gateway.findCaptures !== "function") {
      return undefined;
    }

    return gateway
      .findCaptures(paymentId)
      .find(
        (capture) =>
          capture.orderId === orderId &&
          capture.amount === amount &&
          capture.status === "captured"
      );
  }

  async function processPayment({ paymentId, orderId, amount }) {
    const existing = orders.get(paymentId);
    if (existing && existing.status === "charged") {
      return existing;
    }

    const attemptId = nextAttemptId(paymentId);

    try {
      const charge = await gateway.capture({
        paymentId,
        orderId,
        amount,
        attemptId
      });
      return createOrder({ paymentId, orderId, amount }, charge);
    } catch (error) {
      if (error.code !== "RESPONSE_LOST") {
        throw error;
      }

      const recordedCapture = findRecordedCapture({
        paymentId,
        orderId,
        amount
      });
      if (recordedCapture) {
        return createOrder({ paymentId, orderId, amount }, recordedCapture);
      }

      const retryAttemptId = nextAttemptId(paymentId);
      try {
        const retry = await gateway.capture({
          paymentId,
          orderId,
          amount,
          attemptId: retryAttemptId
        });
        return createOrder({ paymentId, orderId, amount }, retry);
      } catch (retryError) {
        if (retryError.code !== "RESPONSE_LOST") {
          throw retryError;
        }

        const retryCapture = findRecordedCapture({
          paymentId,
          orderId,
          amount
        });
        if (!retryCapture) {
          throw retryError;
        }
        return createOrder({ paymentId, orderId, amount }, retryCapture);
      }
    }
  }

  function pay({ paymentId, orderId, amount }) {
    const existing = orders.get(paymentId);
    if (existing && existing.status === "charged") {
      return Promise.resolve(existing);
    }

    const pending = inFlight.get(paymentId);
    if (pending) {
      return pending;
    }

    const operation = processPayment({ paymentId, orderId, amount });
    inFlight.set(paymentId, operation);
    operation.then(
      () => inFlight.delete(paymentId),
      () => inFlight.delete(paymentId)
    );
    return operation;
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

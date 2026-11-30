function createRefundService({ gateway, orders }) {
  if (!gateway || typeof gateway.refund !== "function") {
    throw new TypeError("gateway with refund() is required");
  }
  const refunds = new Map();
  const inFlight = new Map();

  function getOrder(paymentId) {
    return orders.find(
      (entry) => entry.paymentId === paymentId && entry.status === "charged"
    );
  }

  function processRefund(details) {
    const order = getOrder(details.paymentId);
    if (!order) {
      const error = new Error("order not found");
      error.code = "ORDER_NOT_FOUND";
      throw error;
    }
    if (details.authorizationToken !== order.authorizationToken) {
      const error = new Error("invalid authorization");
      error.code = "UNAUTHORIZED";
      throw error;
    }
    if (!Number.isFinite(details.amount) || details.amount <= 0) {
      const error = new Error("invalid refund amount");
      error.code = "INVALID_AMOUNT";
      throw error;
    }
    const refunded = Array.from(refunds.values())
      .filter((entry) => entry.paymentId === details.paymentId)
      .reduce((total, entry) => total + entry.amount, 0);
    if (refunded + details.amount > order.amount) {
      const error = new Error("refund exceeds captured amount");
      error.code = "REFUND_EXCEEDS_CAPTURE";
      throw error;
    }
    return gateway.refund(details).then((gatewayRefund) => {
      const record = {
        refundId: details.refundId,
        paymentId: details.paymentId,
        amount: details.amount,
        status: "refunded",
        gatewayRefundId: gatewayRefund.gatewayRefundId
      };
      refunds.set(details.refundId, record);
      return record;
    });
  }

  function refund(details) {
    const existing = refunds.get(details.refundId);
    if (existing) {
      return Promise.resolve(existing);
    }
    const active = inFlight.get(details.refundId);
    if (active) {
      return active;
    }
    const operation = Promise.resolve()
      .then(() => processRefund(details))
      .finally(() => inFlight.delete(details.refundId));
    inFlight.set(details.refundId, operation);
    return operation;
  }

  return {
    refund,
    getRefunds: () => Array.from(refunds.values()).map((entry) => ({ ...entry })),
    reset: () => {
      if (inFlight.size) {
        throw new Error("cannot reset while refunds are in flight");
      }
      refunds.clear();
    }
  };
}

module.exports = { createRefundService };

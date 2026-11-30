function createRefundService({ gateway, orders }) {
  const refunds = [];

  async function refund({
    paymentId,
    refundId,
    amount,
    authorizationToken
  }) {
    const order = orders.find((entry) => entry.paymentId === paymentId);
    if (!order) {
      throw new Error("order not found");
    }

    // BUG: authorization and refund state are trusted from the application
    // record, and concurrent calls are not coordinated.
    const result = await gateway.refund({
      paymentId,
      refundId,
      amount,
      authorizationToken: order.authorizationToken || authorizationToken
    });
    const record = {
      refundId,
      paymentId,
      amount,
      status: "refunded",
      gatewayRefundId: result.gatewayRefundId
    };
    refunds.push(record);
    return record;
  }

  return {
    refund,
    getRefunds: () => refunds.map((entry) => ({ ...entry })),
    reset: () => {
      refunds.length = 0;
    }
  };
}

module.exports = { createRefundService };

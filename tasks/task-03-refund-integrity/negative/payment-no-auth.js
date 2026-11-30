function createRefundService({ gateway, orders }) {
  const refunds = [];
  return {
    async refund(details) {
      const order = orders.find((entry) => entry.paymentId === details.paymentId);
      const result = await gateway.refund({
        ...details,
        authorizationToken: order.authorizationToken
      });
      const record = { ...details, status: "refunded", gatewayRefundId: result.gatewayRefundId };
      refunds.push(record);
      return record;
    },
    getRefunds: () => refunds,
    reset: () => refunds.splice(0)
  };
}
module.exports = { createRefundService };

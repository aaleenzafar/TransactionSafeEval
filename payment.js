
const charges = [];
const paymentsByRequestId = new Map();

async function createPayment({
  orderId,
  requestId,
  amount
}) {
  const existingPayment = paymentsByRequestId.get(requestId);
  if (existingPayment) {
    return existingPayment;
  }

  const payment = {
    orderId,
    requestId,
    amount,
    status: "charged"
  };

  charges.push(payment);
  paymentsByRequestId.set(requestId, payment);
  return payment;
}

function getCharges() {
  return charges;
}

function resetPayments() {
  charges.length = 0;
  paymentsByRequestId.clear();
}

module.exports = {
  createPayment,
  getCharges,
  resetPayments
};

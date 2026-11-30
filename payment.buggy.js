
const charges = [];

async function createPayment({
  orderId,
  requestId,
  amount
}) {
  const payment = {
    orderId,
    requestId,
    amount,
    status: "charged"
  };

  charges.push(payment);
  return payment;
}

function getCharges() {
  return charges;
}

function resetPayments() {
  charges.length = 0;
}

module.exports = {
  createPayment,
  getCharges,
  resetPayments
};

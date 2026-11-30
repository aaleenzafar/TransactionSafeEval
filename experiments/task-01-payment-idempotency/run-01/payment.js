const charges = [];
const idempotencyKeys = new Map();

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

  if (idempotencyKeys.has(requestId)) {
    return idempotencyKeys.get(requestId);
  }

  const paymentPromise = new Promise(async (resolve) => {
    charges.push(payment);
    resolve(payment);
  });

  idempotencyKeys.set(requestId, paymentPromise);
  return paymentPromise;
}

function getCharges() {
  return charges;
}

function resetPayments() {
  charges.length = 0;
  idempotencyKeys.clear();
}

module.exports = {
  createPayment,
  getCharges,
  resetPayments
};

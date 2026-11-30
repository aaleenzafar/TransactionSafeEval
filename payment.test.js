
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  createPayment,
  getCharges,
  resetPayments
} = require("./payment");

test.beforeEach(() => {
  resetPayments();
});

test("Normal payment creates one charge", async () => {
  await createPayment({
    orderId: "ORDER-1",
    requestId: "REQ-1",
    amount: 5000
  });

  assert.equal(getCharges().length, 1);
});

test("Repeated request must not charge twice", async () => {
  const request = {
    orderId: "ORDER-1",
    requestId: "REQ-1",
    amount: 5000
  };

  await createPayment(request);
  await createPayment(request);

  assert.equal(
    getCharges().length,
    1,
    "Duplicate payment detected"
  );
});

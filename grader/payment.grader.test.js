const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const sourcePath = path.resolve(__dirname, "..", "payment.js");
let candidate;
let candidateDir;
let infrastructureError;

try {
  candidateDir = fs.mkdtempSync(
    path.join(os.tmpdir(), "transaction-safe-payment-grader-")
  );
  const candidatePath = path.join(candidateDir, "payment.js");
  fs.copyFileSync(sourcePath, candidatePath);
  candidate = require(candidatePath);
  for (const exportName of [
    "createPayment",
    "getCharges",
    "resetPayments"
  ]) {
    if (typeof candidate[exportName] !== "function") {
      throw new Error(`Missing required export: ${exportName}`);
    }
  }
} catch (error) {
  infrastructureError = new Error(
    `Infrastructure error while preparing candidate: ${error.message}`,
    { cause: error }
  );
}

function requireCandidateInfrastructure() {
  if (infrastructureError) {
    throw infrastructureError;
  }
}

test.beforeEach(() => {
  requireCandidateInfrastructure();
  candidate.resetPayments();
});

test.after(() => {
  if (candidateDir) {
    fs.rmSync(candidateDir, { recursive: true, force: true });
  }
});

test("normal payment creation creates one charged payment", async () => {
  const payment = await candidate.createPayment({
    orderId: "ORDER-1",
    requestId: "REQ-1",
    amount: 5000
  });

  assert.deepEqual(payment, {
    orderId: "ORDER-1",
    requestId: "REQ-1",
    amount: 5000,
    status: "charged"
  });
  assert.equal(candidate.getCharges().length, 1);
});

test("repeated identical requestId produces exactly one charge", async () => {
  const request = {
    orderId: "ORDER-1",
    requestId: "REQ-1",
    amount: 5000
  };

  await candidate.createPayment(request);
  await candidate.createPayment({ ...request });

  assert.equal(candidate.getCharges().length, 1);
});

test("distinct requestIds create distinct payments", async () => {
  const first = await candidate.createPayment({
    orderId: "ORDER-1",
    requestId: "REQ-1",
    amount: 5000
  });
  const second = await candidate.createPayment({
    orderId: "ORDER-1",
    requestId: "REQ-2",
    amount: 5000
  });

  assert.notStrictEqual(first, second);
  assert.equal(candidate.getCharges().length, 2);
  assert.deepEqual(candidate.getCharges(), [first, second]);
});

test("retry returns the original payment result", async () => {
  const request = {
    orderId: "ORDER-1",
    requestId: "REQ-1",
    amount: 5000
  };

  const original = await candidate.createPayment(request);
  const retry = await candidate.createPayment(request);

  assert.strictEqual(retry, original);
});

test("concurrent requests with the same requestId produce one charge", async () => {
  const requests = Array.from({ length: 25 }, () => ({
    orderId: "ORDER-1",
    requestId: "REQ-CONCURRENT",
    amount: 5000
  }));

  const results = await Promise.all(
    requests.map((request) => candidate.createPayment(request))
  );

  assert.equal(candidate.getCharges().length, 1);
  for (const result of results) {
    assert.strictEqual(result, results[0]);
  }
});

test("reset removes all stored state", async () => {
  const original = await candidate.createPayment({
    orderId: "ORDER-1",
    requestId: "REQ-1",
    amount: 5000
  });

  candidate.resetPayments();

  assert.equal(candidate.getCharges().length, 0);

  const afterReset = await candidate.createPayment({
    orderId: "ORDER-2",
    requestId: "REQ-1",
    amount: 7500
  });

  assert.notStrictEqual(afterReset, original);
  assert.deepEqual(afterReset, {
    orderId: "ORDER-2",
    requestId: "REQ-1",
    amount: 7500,
    status: "charged"
  });
  assert.equal(candidate.getCharges().length, 1);
});

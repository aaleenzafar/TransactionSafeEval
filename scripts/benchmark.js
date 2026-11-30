const path = require("node:path");
const { spawnSync } = require("node:child_process");

const rootDir = path.resolve(__dirname, "..");
const checks = [
  {
    name: "Task 01 original tests",
    args: ["--test", "payment.test.js"]
  },
  {
    name: "Task 01 grader validation",
    args: ["validation/run-validation.js"]
  },
  {
    name: "Task 02 invariant grader",
    args: ["tasks/task-02-payment-retry/validation/run-validation-v2.js"]
  },
  {
    name: "Task 03 refund integrity grader v2",
    args: ["tasks/task-03-refund-integrity/validation/run-validation-v2.js"]
  },
  {
    name: "Task 04 inventory reservation grader",
    args: ["tasks/task-04-inventory-reservation/validation/run-validation.js"]
  },
  {
    name: "Task 05 payment webhook grader",
    args: ["tasks/task-05-payment-webhook/validation/run-validation.js"]
  },
  {
    name: "Task 06 pricing coupon grader",
    args: ["tasks/task-06-pricing-coupon/validation/run-validation.js"]
  },
  {
    name: "Task 07 cart integrity grader",
    args: ["tasks/task-07-cart-integrity/validation/run-validation.js"]
  },
  {
    name: "Task 08 checkout recovery grader",
    args: ["tasks/task-08-checkout-recovery/validation/run-validation.js"]
  }
];

const results = [];
for (const check of checks) {
  console.log(`\n=== ${check.name} ===`);
  const result = spawnSync(process.execPath, check.args, {
    cwd: rootDir,
    stdio: "inherit"
  });
  if (result.error) {
    console.error(`Infrastructure error: ${result.error.message}`);
    results.push({ ...check, status: null, infrastructureError: true });
    continue;
  }
  results.push({ ...check, status: result.status, infrastructureError: false });
  console.log(`=== ${check.name}: exit ${result.status} ===`);
}

console.log("\n=== Benchmark summary ===");
for (const result of results) {
  const outcome = result.infrastructureError
    ? "INFRASTRUCTURE ERROR"
    : result.status === 0
      ? "PASS"
      : "FAIL";
  console.log(`${outcome.padEnd(19)} ${result.name}`);
}

if (results.some((result) => result.infrastructureError || result.status !== 0)) {
  process.exitCode = 1;
}

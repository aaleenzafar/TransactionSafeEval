const path = require("node:path");
const { spawnSync } = require("node:child_process");

const rootDir = path.resolve(__dirname, "..");
const commands = [
  {
    name: "Task 02 payment-retry grader",
    script: path.join(
      rootDir,
      "tasks",
      "task-02-payment-retry",
      "validation",
      "run-validation-v2.js"
    )
  },
  {
    name: "Task 03 refund-integrity grader",
    script: path.join(
      rootDir,
      "tasks",
      "task-03-refund-integrity",
      "validation",
      "run-validation-v2.js"
    )
  },
  {
    name: "Task 04 inventory-reservation grader",
    script: path.join(
      rootDir,
      "tasks",
      "task-04-inventory-reservation",
      "validation",
      "run-validation.js"
    )
  },
  {
    name: "Task 05 payment-webhook grader",
    script: path.join(
      rootDir,
      "tasks",
      "task-05-payment-webhook",
      "validation",
      "run-validation.js"
    )
  },
  {
    name: "Task 06 pricing-coupon grader",
    script: path.join(
      rootDir,
      "tasks",
      "task-06-pricing-coupon",
      "validation",
      "run-validation.js"
    )
  },
  {
    name: "Task 07 cart-integrity grader",
    script: path.join(
      rootDir,
      "tasks",
      "task-07-cart-integrity",
      "validation",
      "run-validation.js"
    )
  },
  {
    name: "Task 08 checkout-recovery grader",
    script: path.join(
      rootDir,
      "tasks",
      "task-08-checkout-recovery",
      "validation",
      "run-validation.js"
    )
  }
];

function runCommand(command) {
  console.log(`\n=== ${command.name} ===`);
  const result = spawnSync(process.execPath, [command.script], {
    cwd: rootDir,
    stdio: "inherit"
  });
  if (result.error) {
    console.error(`Infrastructure error: ${result.error.message}`);
    return false;
  }
  console.log(`=== ${command.name}: exit ${result.status} ===`);
  return result.status === 0;
}

const successful = commands.every(runCommand);
if (!successful) {
  process.exitCode = 1;
}

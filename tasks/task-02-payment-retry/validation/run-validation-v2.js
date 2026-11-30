const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const taskDir = path.resolve(__dirname, "..");
const graderSource = path.join(
  taskDir,
  "evaluator",
  "payment-retry.grader.v2.test.js"
);
const gatewaySource = path.join(taskDir, "starter", "gateway.js");
const implementations = [
  {
    name: "starter/payment.js (documented buggy starter)",
    source: path.join(taskDir, "starter", "payment.js"),
    expectedFailures: new Set([
      "lost response accepts rejection or immediate reconciliation",
      "sequential retries return one consistent payment",
      "concurrent initial calls produce one consistent payment",
      "concurrent retries after loss produce one consistent payment"
    ])
  },
  {
    name: "reference/payment.js (verified reference)",
    source: path.join(taskDir, "reference", "payment.js"),
    expectedFailures: new Set()
  },
  {
    name: "negative/payment-no-lock.js",
    source: path.join(taskDir, "negative", "payment-no-lock.js"),
    expectedFailures: new Set([
      "lost response accepts rejection or immediate reconciliation",
      "sequential retries return one consistent payment",
      "concurrent initial calls produce one consistent payment",
      "concurrent retries after loss produce one consistent payment"
    ])
  },
  {
    name: "negative/payment-blind-retry.js",
    source: path.join(taskDir, "negative", "payment-blind-retry.js"),
    expectedFailures: new Set([
      "lost response accepts rejection or immediate reconciliation",
      "sequential retries return one consistent payment",
      "concurrent initial calls produce one consistent payment",
      "concurrent retries after loss produce one consistent payment"
    ])
  }
];

function parseTests(output) {
  return output
    .split(/\r?\n/)
    .map((line) => line.match(/^(ok|not ok) \d+ - (.+)$/))
    .filter(Boolean)
    .filter((match) => !match[2].includes("payment-retry.grader.v2.test.js"))
    .map((match) => ({
      name: match[2],
      status: match[1] === "ok" ? "pass" : "fail"
    }));
}

function runImplementation(implementation) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "task-02-validation-v2-"));
  const runtimeDir = path.join(tempDir, "runtime");
  const evaluatorDir = path.join(tempDir, "evaluator");
  fs.mkdirSync(runtimeDir);
  fs.mkdirSync(evaluatorDir);

  try {
    fs.copyFileSync(gatewaySource, path.join(runtimeDir, "gateway.js"));
    fs.copyFileSync(implementation.source, path.join(runtimeDir, "payment.js"));
    fs.copyFileSync(
      graderSource,
      path.join(evaluatorDir, "payment-retry.grader.v2.test.js")
    );
    const result = spawnSync(
      process.execPath,
      ["--test", path.join(evaluatorDir, "payment-retry.grader.v2.test.js")],
      {
        cwd: taskDir,
        encoding: "utf8",
        env: { ...process.env, TASK02_RUNTIME_DIR: runtimeDir }
      }
    );
    const output = `${result.stdout || ""}${result.stderr || ""}`;
    const tests = parseTests(output);
    return {
      ...implementation,
      tests,
      output,
      infrastructureError:
        result.error ||
        (tests.length === 0
          ? new Error("No grader test results were produced")
          : null)
    };
  } finally {
    fs.rmSync(tempDir, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100
    });
  }
}

function matchesExpectedOutcome(result) {
  if (result.infrastructureError || result.tests.length !== 6) return false;
  return result.tests.every((test) => {
    const expected = result.expectedFailures.has(test.name) ? "fail" : "pass";
    return test.status === expected;
  });
}

const results = implementations.map(runImplementation);
for (const result of results) {
  console.log(`\n${result.name}`);
  if (result.infrastructureError) {
    console.log(`  INFRASTRUCTURE ERROR ${result.infrastructureError.message}`);
  }
  for (const test of result.tests) {
    console.log(`  ${test.status.toUpperCase().padEnd(4)} ${test.name}`);
  }
}

console.log("\nValidation summary");
for (const result of results) {
  const passed = result.tests.filter((test) => test.status === "pass").length;
  const failed = result.tests.filter((test) => test.status === "fail").length;
  console.log(`  ${result.name}: ${passed} passed, ${failed} failed`);
}

if (results.some((result) => !matchesExpectedOutcome(result))) {
  console.error("\nUnexpected validation outcome or infrastructure error.");
  process.exitCode = 1;
}

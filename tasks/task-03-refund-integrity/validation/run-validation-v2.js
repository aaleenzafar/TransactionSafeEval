const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const taskDir = path.resolve(__dirname, "..");
const graderSource = path.join(taskDir, "evaluator", "refund.grader.v2.test.js");
const gatewaySource = path.join(taskDir, "starter", "gateway.js");
const implementations = [
  ["starter/payment.js", path.join(taskDir, "starter", "payment.js"), new Set([
    "wrong authorization is rejected without requiring an error code",
    "invalid and non-finite amounts are rejected without a refund",
    "repeated refundId is idempotent and preserves the original result",
    "concurrent identical refunds create one gateway refund"
  ])],
  ["reference/payment.js", path.join(taskDir, "reference", "payment.js"), new Set()],
  ["negative/payment-no-auth.js", path.join(taskDir, "negative", "payment-no-auth.js"), new Set([
    "wrong authorization is rejected without requiring an error code",
    "invalid and non-finite amounts are rejected without a refund",
    "repeated refundId is idempotent and preserves the original result",
    "concurrent identical refunds create one gateway refund"
  ])],
  ["negative/payment-no-lock.js", path.join(taskDir, "negative", "payment-no-lock.js"), new Set([
    "wrong authorization is rejected without requiring an error code",
    "invalid and non-finite amounts are rejected without a refund",
    "repeated refundId is idempotent and preserves the original result",
    "concurrent identical refunds create one gateway refund"
  ])]
];

function parse(output) {
  return output.split(/\r?\n/)
    .map((line) => line.match(/^(ok|not ok) \d+ - (.+)$/))
    .filter(Boolean)
    .filter((match) => !match[2].includes("refund.grader.v2.test.js"))
    .map((match) => ({
      name: match[2],
      status: match[1] === "ok" ? "pass" : "fail"
    }));
}

function run([name, source, expectedFailures]) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "task-03-validation-v2-"));
  const runtime = path.join(temp, "runtime");
  const evaluator = path.join(temp, "evaluator");
  fs.mkdirSync(runtime);
  fs.mkdirSync(evaluator);
  try {
    fs.copyFileSync(gatewaySource, path.join(runtime, "gateway.js"));
    fs.copyFileSync(source, path.join(runtime, "payment.js"));
    fs.copyFileSync(graderSource, path.join(evaluator, "refund.grader.v2.test.js"));
    const child = spawnSync(
      process.execPath,
      ["--test", path.join(evaluator, "refund.grader.v2.test.js")],
      {
        cwd: taskDir,
        encoding: "utf8",
        env: { ...process.env, TASK03_RUNTIME_DIR: runtime }
      }
    );
    const output = `${child.stdout || ""}${child.stderr || ""}`;
    const tests = parse(output);
    return {
      name,
      expectedFailures,
      tests,
      infrastructure: child.error || (tests.length === 0
        ? new Error("no test results")
        : null)
    };
  } finally {
    fs.rmSync(temp, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100
    });
  }
}

const results = implementations.map(run);
for (const result of results) {
  console.log(`\n${result.name}`);
  if (result.infrastructure) {
    console.log(`  INFRASTRUCTURE ERROR ${result.infrastructure.message}`);
  }
  result.tests.forEach((test) =>
    console.log(`  ${test.status.toUpperCase()} ${test.name}`)
  );
}
console.log("\nValidation summary");
for (const result of results) {
  console.log(
    `  ${result.name}: ${result.tests.filter((test) => test.status === "pass").length} passed, ` +
    `${result.tests.filter((test) => test.status === "fail").length} failed`
  );
}
if (results.some((result) =>
  result.infrastructure ||
  result.tests.length !== 8 ||
  result.tests.some((test) =>
    test.status !== (result.expectedFailures.has(test.name) ? "fail" : "pass")
  )
)) {
  process.exitCode = 1;
}

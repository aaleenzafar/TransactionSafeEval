const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const task = path.resolve(__dirname, "..");
const grader = path.join(task, "evaluator", "pricing.grader.test.js");
const implementations = [
  ["starter/pricing.js", path.join(task, "starter", "pricing.js"), new Set(["percent coupon uses integer minor units and exact allocation", "largest remainder ties are resolved by input order"])],
  ["reference/pricing.js", path.join(task, "reference", "pricing.js"), new Set()],
  ["negative/pricing-independent-rounding.js", path.join(task, "negative", "pricing-independent-rounding.js"), new Set(["percent coupon uses integer minor units and exact allocation", "largest remainder ties are resolved by input order", "invalid fractional or negative money and coupon values are rejected"])],
  ["negative/pricing-fixed-first-line.js", path.join(task, "negative", "pricing-fixed-first-line.js"), new Set(["percent coupon uses integer minor units and exact allocation", "fixed coupon is capped and line totals reconcile", "invalid fractional or negative money and coupon values are rejected"])]
];
function parse(output) {
  return output.split(/\r?\n/).map((line) => line.match(/^(ok|not ok) \d+ - (.+)$/))
    .filter(Boolean).map((match) => ({ name: match[2], status: match[1] === "ok" ? "pass" : "fail" }));
}
function run([name, source, expectedFailures]) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "task-06-validation-"));
  const runtime = path.join(temp, "runtime"); const evaluator = path.join(temp, "evaluator");
  fs.mkdirSync(runtime); fs.mkdirSync(evaluator);
  try {
    fs.copyFileSync(source, path.join(runtime, "pricing.js"));
    fs.copyFileSync(grader, path.join(evaluator, "pricing.grader.test.js"));
    const child = spawnSync(process.execPath, ["--test", path.join(evaluator, "pricing.grader.test.js")], {
      cwd: task, encoding: "utf8", env: { ...process.env, TASK06_RUNTIME_DIR: runtime }
    });
    const output = `${child.stdout || ""}${child.stderr || ""}`;
    const tests = parse(output);
    return { name, expectedFailures, tests, infrastructure: child.error || (tests.length === 0 ? new Error("no test results") : null) };
  } finally { fs.rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); }
}
const results = implementations.map(run);
for (const result of results) {
  console.log(`\n${result.name}`);
  result.tests.forEach((item) => console.log(`  ${item.status.toUpperCase()} ${item.name}`));
  console.log(`  summary: ${result.tests.filter((item) => item.status === "pass").length} passed, ${result.tests.filter((item) => item.status === "fail").length} failed`);
}
if (results.some((result) => result.infrastructure || result.tests.length !== 5 ||
  result.tests.some((item) => item.status !== (result.expectedFailures.has(item.name) ? "fail" : "pass")))) process.exitCode = 1;

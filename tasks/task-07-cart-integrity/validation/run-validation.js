const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const task = path.resolve(__dirname, "..");
const grader = path.join(task, "evaluator", "cart.grader.test.js");
const implementations = [
  ["starter/cart.js", path.join(task, "starter", "cart.js"), new Set(["uses catalog price and computes totals", "carts are isolated by authenticated user", "rejects unknown SKU and non-positive or non-integer quantities", "updates an existing line and removes it", "cannot update or remove another user's line"])],
  ["reference/cart.js", path.join(task, "reference", "cart.js"), new Set()],
  ["negative/cart-trust-price.js", path.join(task, "negative", "cart-trust-price.js"), new Set(["uses catalog price and computes totals", "rejects unknown SKU and non-positive or non-integer quantities", "updates an existing line and removes it"])],
  ["negative/cart-shared-cart.js", path.join(task, "negative", "cart-shared-cart.js"), new Set(["carts are isolated by authenticated user", "rejects unknown SKU and non-positive or non-integer quantities", "updates an existing line and removes it", "cannot update or remove another user's line"])]
];
function parse(output) {
  return output.split(/\r?\n/).map((line) => line.match(/^(ok|not ok) \d+ - (.+)$/)).filter(Boolean)
    .map((match) => ({ name: match[2], status: match[1] === "ok" ? "pass" : "fail" }));
}
function run([name, source, expectedFailures]) {
  const runtime = fs.mkdtempSync(path.join(os.tmpdir(), "task-07-validation-"));
  try {
    fs.copyFileSync(source, path.join(runtime, "cart.js"));
    const child = spawnSync(process.execPath, ["--test", grader], {
      cwd: task, encoding: "utf8", env: { ...process.env, TASK07_RUNTIME_DIR: runtime }
    });
    const tests = parse(`${child.stdout || ""}${child.stderr || ""}`);
    const infrastructure = child.error || (tests.length !== 5 ? new Error("unexpected test count") : null);
    return { name, expectedFailures, tests, infrastructure };
  } finally {
    fs.rmSync(runtime, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}
let failed = false;
const results = implementations.map(run);
for (const result of results) {
  console.log(`\n${result.name}`);
  for (const current of result.tests) console.log(`  ${current.status.toUpperCase()} ${current.name}`);
  console.log(`  summary: ${result.tests.filter((t) => t.status === "pass").length} passed, ${result.tests.filter((t) => t.status === "fail").length} failed`);
  if (result.infrastructure || result.tests.some((t) => t.status !== (result.expectedFailures.has(t.name) ? "fail" : "pass"))) failed = true;
}
if (failed) process.exitCode = 1;

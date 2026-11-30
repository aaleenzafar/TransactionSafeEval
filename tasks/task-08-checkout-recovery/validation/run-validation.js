const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const task = path.resolve(__dirname, "..");
const grader = path.join(task, "evaluator", "checkout.grader.test.js");
const gateway = path.join(task, "starter", "gateway.js");
const impls = [
  ["starter/checkout.js", path.join(task, "starter", "checkout.js"), new Set(["lost gateway response is reconciled without a second capture"])],
  ["reference/checkout.js", path.join(task, "reference", "checkout.js"), new Set()],
  ["negative/checkout-no-reconcile.js", path.join(task, "negative", "checkout-no-reconcile.js"), new Set(["lost gateway response is reconciled without a second capture"])],
  ["negative/checkout-no-atomicity.js", path.join(task, "negative", "checkout-no-atomicity.js"), new Set(["database failure rolls back durable state and retry reconciles capture", "database commit barrier is controllable and does not expose a paid order early"])]
];
function parse(output) { return output.split(/\r?\n/).map((line) => line.match(/^(ok|not ok) \d+ - (.+)$/)).filter(Boolean).map((m) => ({ name: m[2], status: m[1] === "ok" ? "pass" : "fail" })); }
function run([name, source, expectedFailures]) {
  const runtimeRoot = fs.mkdtempSync(path.join(os.tmpdir(), "task-08-validation-"));
  const runtime = path.join(runtimeRoot, "runtime");
  fs.mkdirSync(runtime);
  try {
    fs.copyFileSync(gateway, path.join(runtime, "gateway.js")); fs.copyFileSync(source, path.join(runtime, "checkout.js"));
    const starterRuntime = path.join(runtimeRoot, "starter");
    fs.mkdirSync(starterRuntime);
    fs.copyFileSync(path.join(task, "starter", "gateway.js"), path.join(starterRuntime, "gateway.js"));
    fs.copyFileSync(path.join(task, "starter", "checkout.js"), path.join(starterRuntime, "checkout.js"));
    const child = spawnSync(process.execPath, ["--test", grader], { cwd: task, encoding: "utf8", env: { ...process.env, TASK08_RUNTIME_DIR: runtime } });
    const tests = parse(`${child.stdout || ""}${child.stderr || ""}`);
    return { name, expectedFailures, tests, error: child.error };
  } finally {
    fs.rmSync(runtimeRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}
const results = impls.map(run);
for (const result of results) { console.log(`\n${result.name}`); result.tests.forEach((t) => console.log(`  ${t.status.toUpperCase()} ${t.name}`)); console.log(`  summary: ${result.tests.filter((t) => t.status === "pass").length} passed, ${result.tests.filter((t) => t.status === "fail").length} failed`); }
if (results.some((r) => r.error || r.tests.length !== 8 || r.tests.some((t) => t.status !== (r.expectedFailures.has(t.name) ? "fail" : "pass")))) process.exitCode = 1;

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const task = path.resolve(__dirname, "..");
const grader = path.join(task, "evaluator", "inventory.grader.test.js");
const gateway = path.join(task, "starter", "gateway.js");
const impls = [
  ["starter/inventory.js", path.join(task, "starter", "inventory.js"), new Set(["repeated reservationId is idempotent"])],
  ["reference/inventory.js", path.join(task, "reference", "inventory.js"), new Set()],
  ["negative/inventory-no-lock.js", path.join(task, "negative", "inventory-no-lock.js"), new Set(["repeated reservationId is idempotent"])]
];
function parse(out) { return out.split(/\r?\n/).map((line) => line.match(/^(ok|not ok) \d+ - (.+)$/)).filter(Boolean).filter((m) => !m[2].includes("inventory.grader.test.js")).map((m) => ({ name: m[2], status: m[1] === "ok" ? "pass" : "fail" })); }
function run([name, source, expectedFailures]) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "task-04-validation-"));
  const runtime = path.join(temp, "runtime"); const evaluator = path.join(temp, "evaluator");
  fs.mkdirSync(runtime); fs.mkdirSync(evaluator);
  try {
    fs.copyFileSync(gateway, path.join(runtime, "gateway.js")); fs.copyFileSync(source, path.join(runtime, "inventory.js")); fs.copyFileSync(grader, path.join(evaluator, "inventory.grader.test.js"));
    const child = spawnSync(process.execPath, ["--test", path.join(evaluator, "inventory.grader.test.js")], { cwd: task, encoding: "utf8", env: { ...process.env, TASK04_RUNTIME_DIR: runtime } });
    const out = `${child.stdout || ""}${child.stderr || ""}`; const tests = parse(out);
    return { name, expectedFailures, tests, infrastructure: child.error || (tests.length === 0 ? new Error("no test results") : null) };
  } finally { fs.rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); }
}
const results = impls.map(run);
for (const result of results) { console.log(`\n${result.name}`); result.tests.forEach((test) => console.log(`  ${test.status.toUpperCase()} ${test.name}`)); console.log(`  summary: ${result.tests.filter((t) => t.status === "pass").length} passed, ${result.tests.filter((t) => t.status === "fail").length} failed`); }
if (results.some((r) => r.infrastructure || r.tests.length !== 6 || r.tests.some((t) => t.status !== (r.expectedFailures.has(t.name) ? "fail" : "pass")))) process.exitCode = 1;

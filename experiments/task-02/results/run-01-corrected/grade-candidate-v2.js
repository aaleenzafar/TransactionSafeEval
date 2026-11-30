const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");

const resultsDir = __dirname;
const runDir = path.resolve(resultsDir, "..", "..", "run-01");
const taskDir = path.resolve(
  resultsDir,
  "..",
  "..",
  "..",
  "..",
  "tasks",
  "task-02-payment-retry"
);
const candidatePath = path.join(runDir, "payment.js");
const gatewayPath = path.join(runDir, "gateway.js");
const graderPath = path.join(
  taskDir,
  "evaluator",
  "payment-retry.grader.v2.test.js"
);
const referencePath = path.join(taskDir, "reference", "payment.js");

function sha256(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function parseTests(output) {
  return output
    .split(/\r?\n/)
    .map((line) => line.match(/^(ok|not ok) \d+ - (.+)$/))
    .filter(Boolean)
    .filter((match) => !match[2].includes("payment-retry.grader.v2.test.js"))
    .map((match) => ({
      name: match[2],
      status: match[1] === "ok" ? "PASS" : "FAIL"
    }));
}

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "task-02-candidate-grade-v2-"));
const runtimeDir = path.join(tempDir, "runtime");
const evaluatorDir = path.join(tempDir, "evaluator");
fs.mkdirSync(runtimeDir);
fs.mkdirSync(evaluatorDir);

let result;
try {
  fs.copyFileSync(candidatePath, path.join(runtimeDir, "payment.js"));
  fs.copyFileSync(gatewayPath, path.join(runtimeDir, "gateway.js"));
  fs.copyFileSync(graderPath, path.join(evaluatorDir, "payment-retry.grader.v2.test.js"));

  const processResult = spawnSync(
    process.execPath,
    ["--test", path.join(evaluatorDir, "payment-retry.grader.v2.test.js")],
    {
      cwd: taskDir,
      encoding: "utf8",
      env: { ...process.env, TASK02_RUNTIME_DIR: runtimeDir }
    }
  );
  const output = `${processResult.stdout || ""}${processResult.stderr || ""}`;
  const tests = parseTests(output);
  const candidateHash = sha256(candidatePath);
  const stagedHash = sha256(path.join(runtimeDir, "payment.js"));
  const infrastructureErrors = [];
  if (processResult.error) infrastructureErrors.push(processResult.error.message);
  if (tests.length === 0) infrastructureErrors.push("No grader test results were produced");
  if (candidateHash !== stagedHash) {
    infrastructureErrors.push("Staged candidate hash does not match candidate hash");
  }

  result = {
    timestamp: new Date().toISOString(),
    candidateLabel: "GitHub Copilot Auto — Run 01",
    modelIdentity: "GitHub Copilot Auto; underlying model not independently verified",
    candidateSha256: candidateHash,
    stagedCandidateSha256: stagedHash,
    graderSha256: sha256(graderPath),
    referenceSha256: sha256(referencePath),
    originalResultPreserved: fs.existsSync(
      path.resolve(resultsDir, "..", "run-01", "REPORT.md")
    ),
    candidateLoadedFromStagedCopy: candidateHash === stagedHash,
    exitCode: processResult.status,
    tests,
    assertionFailures: tests.filter((test) => test.status === "FAIL"),
    infrastructureErrors,
    rawOutput: output
  };
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}

fs.writeFileSync(
  path.join(resultsDir, "raw-output.txt"),
  result.rawOutput,
  "utf8"
);
fs.writeFileSync(
  path.join(resultsDir, "result.json"),
  JSON.stringify({ ...result, rawOutput: undefined }, null, 2),
  "utf8"
);

const passed = result.tests.filter((test) => test.status === "PASS").length;
const failed = result.tests.filter((test) => test.status === "FAIL").length;
const report = [
  "# Task 02 — Run 01 corrected private grade",
  "",
  `- Timestamp (UTC): ${result.timestamp}`,
  `- Candidate label: ${result.candidateLabel}`,
  `- Model identity: ${result.modelIdentity}`,
  "- Grader version: `payment-retry.grader.v2.test.js`",
  "- Command: `node --test <isolated-temp>\\evaluator\\payment-retry.grader.v2.test.js`",
  `- Process exit code: ${result.exitCode}`,
  "",
  "## Hashes",
  "",
  `- Candidate SHA-256: \`${result.candidateSha256}\``,
  `- Staged candidate SHA-256: \`${result.stagedCandidateSha256}\``,
  `- Corrected grader SHA-256: \`${result.graderSha256}\``,
  `- Reference SHA-256: \`${result.referenceSha256}\``,
  "",
  "The candidate was staged as `payment.js` in a fresh temporary runtime and",
  "the grader received `TASK02_RUNTIME_DIR` pointing to that runtime.",
  "Matching candidate/staged hashes verify that the candidate was loaded.",
  "",
  "## Per-test results",
  "",
  "| Test | Result |",
  "|---|---|",
  ...result.tests.map((test) => `| ${test.name} | ${test.status} |`),
  "",
  `Summary: **${passed} passed**, **${failed} failed**.`,
  "",
  "## Assertion failures",
  "",
  ...(result.assertionFailures.length
    ? result.assertionFailures.map((test) => `- ${test.name}`)
    : ["- None"]),
  "",
  "## Infrastructure errors",
  "",
  ...(result.infrastructureErrors.length
    ? result.infrastructureErrors.map((error) => `- ${error}`)
    : ["- None"]),
  "",
  `Original result preserved: **${result.originalResultPreserved}**.`,
  "",
  "The candidate was not modified or repaired."
].join("\n");
fs.writeFileSync(path.join(resultsDir, "REPORT.md"), `${report}\n`, "utf8");
console.log(report);
if (result.infrastructureErrors.length > 0) process.exitCode = 2;

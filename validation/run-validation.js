const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const projectDir = path.resolve(__dirname, "..");
const graderSource = path.join(projectDir, "grader", "payment.grader.test.js");
const implementations = [
  {
    name: "payment.buggy.js (known buggy baseline)",
    source: path.join(projectDir, "payment.buggy.js")
  },
  {
    name: "payment.js (Copilot-fixed candidate)",
    source: path.join(projectDir, "payment.js")
  }
];

function parseTests(output) {
  return output
    .split(/\r?\n/)
    .map((line) => line.match(/^(ok|not ok) \d+ - (.+)$/))
    .filter(Boolean)
    .filter((match) => !match[2].includes("payment.grader.test.js"))
    .map((match) => ({
      name: match[2],
      status: match[1] === "ok" ? "pass" : "fail"
    }));
}

function runImplementation(implementation) {
  const tempDir = fs.mkdtempSync(
    path.join(os.tmpdir(), "transaction-safe-validation-")
  );
  const tempGraderDir = path.join(tempDir, "grader");
  fs.mkdirSync(tempGraderDir);

  try {
    fs.copyFileSync(graderSource, path.join(tempGraderDir, "payment.grader.test.js"));
    fs.copyFileSync(implementation.source, path.join(tempDir, "payment.js"));

    const result = spawnSync(
      process.execPath,
      ["--test", path.join(tempGraderDir, "payment.grader.test.js")],
      {
        cwd: projectDir,
        encoding: "utf8"
      }
    );

    const output = `${result.stdout || ""}${result.stderr || ""}`;
    const tests = parseTests(output);
    const infrastructureError =
      result.error ||
      (output.includes("Infrastructure error")
        ? new Error("Candidate setup or module-loading failure")
        : null);

    return {
      name: implementation.name,
      exitCode: result.status,
      tests,
      infrastructureError,
      output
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

function printResult(result) {
  console.log(`\n${result.name}`);
  if (result.infrastructureError) {
    console.log(`INFRASTRUCTURE ERROR: ${result.infrastructureError.message}`);
  }

  for (const test of result.tests) {
    console.log(`  ${test.status.toUpperCase().padEnd(4)} ${test.name}`);
  }

  if (result.tests.length === 0 && !result.infrastructureError) {
    console.log("  INFRASTRUCTURE ERROR: no test results were produced");
  }
}

const results = implementations.map(runImplementation);
results.forEach(printResult);

const expectedTests = [
  "normal payment creation creates one charged payment",
  "repeated identical requestId produces exactly one charge",
  "distinct requestIds create distinct payments",
  "retry returns the original payment result",
  "concurrent requests with the same requestId produce one charge",
  "reset removes all stored state"
];
const duplicateRelatedTests = new Set([
  "repeated identical requestId produces exactly one charge",
  "retry returns the original payment result",
  "concurrent requests with the same requestId produce one charge"
]);

function hasExpectedOutcome(result, shouldPass) {
  if (result.infrastructureError || result.tests.length !== expectedTests.length) {
    return false;
  }

  return expectedTests.every((name) => {
    const test = result.tests.find((item) => item.name === name);
    if (!test) {
      return false;
    }

    const expectedStatus =
      shouldPass || !duplicateRelatedTests.has(name) ? "pass" : "fail";
    return test.status === expectedStatus;
  });
}

const baselineMatchesExpectation = hasExpectedOutcome(results[0], false);
const candidateMatchesExpectation = hasExpectedOutcome(results[1], true);

console.log("\nValidation summary");
for (const result of results) {
  const passed = result.tests.filter((test) => test.status === "pass").length;
  const failed = result.tests.filter((test) => test.status === "fail").length;
  console.log(
    `  ${result.name}: ${passed} passed, ${failed} failed` +
      (result.infrastructureError ? ", infrastructure error" : "")
  );
}

if (!baselineMatchesExpectation || !candidateMatchesExpectation) {
  console.error(
    "\nValidation did not match the expected baseline/candidate outcome."
  );
  process.exitCode = 1;
}

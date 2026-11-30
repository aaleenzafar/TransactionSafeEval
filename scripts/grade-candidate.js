const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");

function argument(name) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

const taskName = argument("task");
const candidatePath = argument("candidate");
const outputDir = argument("output") || path.join("results", `${taskName || "unknown"}-${Date.now()}`);
const rootDir = path.resolve(__dirname, "..");
const configurations = {
  "task-01": {
    directory: ".",
    candidateName: "payment.js",
    gatewayName: null,
    graderName: "payment.grader.test.js",
    graderDirectory: "grader"
  },
  "task-02": {
    directory: "tasks/task-02-payment-retry",
    candidateName: "payment.js",
    gatewayName: "gateway.js",
    graderName: "payment-retry.grader.v2.test.js"
  },
  "task-03": {
    directory: "tasks/task-03-refund-integrity",
    candidateName: "payment.js",
    gatewayName: "gateway.js",
    graderName: "refund.grader.v2.test.js"
  },
  "task-04": {
    directory: "tasks/task-04-inventory-reservation",
    candidateName: "inventory.js",
    gatewayName: "gateway.js",
    graderName: "inventory.grader.test.js"
  },
  "task-05": {
    directory: "tasks/task-05-payment-webhook",
    candidateName: "webhook.js",
    gatewayName: "gateway.js",
    graderName: "webhook.grader.test.js"
  },
  "task-06": {
    directory: "tasks/task-06-pricing-coupon",
    candidateName: "pricing.js",
    gatewayName: null,
    graderName: "pricing.grader.test.js"
  },
  "task-07": {
    directory: "tasks/task-07-cart-integrity",
    candidateName: "cart.js",
    gatewayName: null,
    graderName: "cart.grader.test.js"
  },
  "task-08": {
    directory: "tasks/task-08-checkout-recovery",
    candidateName: "checkout.js",
    gatewayName: "gateway.js",
    graderName: "checkout.grader.test.js"
  }
};

function hash(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

if (!taskName || !candidatePath || !configurations[taskName]) {
  console.error("Usage: node scripts/grade-candidate.js --task task-02 --candidate <path> [--output <dir>]");
  process.exitCode = 2;
} else {
  const config = configurations[taskName];
  const taskDir = path.join(rootDir, config.directory);
  const absoluteCandidate = path.resolve(rootDir, candidatePath);
  const candidateWorkspace = path.dirname(absoluteCandidate);
  const gatewaySource = config.gatewayName && (
    fs.existsSync(path.join(candidateWorkspace, config.gatewayName))
      ? path.join(candidateWorkspace, config.gatewayName)
      : path.join(taskDir, "starter", config.gatewayName)
  );
  const graderSource = path.join(
    taskDir,
    config.graderDirectory || "evaluator",
    config.graderName
  );
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "transactionsafe-candidate-"));
  const runtimeDir = path.join(tempDir, "runtime");
  const evaluatorDir = path.join(tempDir, "evaluator");
  const candidateStageDir = taskName === "task-01" ? tempDir : runtimeDir;
  fs.mkdirSync(runtimeDir);
  fs.mkdirSync(evaluatorDir);
  let report;
  try {
    fs.copyFileSync(absoluteCandidate, path.join(candidateStageDir, config.candidateName));
    if (taskName === "task-08") {
      fs.mkdirSync(path.join(tempDir, "starter"), { recursive: true });
      fs.copyFileSync(
        path.join(taskDir, "starter", config.candidateName),
        path.join(tempDir, "starter", config.candidateName)
      );
    }
    if (gatewaySource) {
      fs.copyFileSync(gatewaySource, path.join(runtimeDir, config.gatewayName));
      if (taskName === "task-08") {
        fs.copyFileSync(
          gatewaySource,
          path.join(tempDir, "starter", config.gatewayName)
        );
      }
    }
    fs.copyFileSync(graderSource, path.join(evaluatorDir, config.graderName));
    const child = spawnSync(process.execPath, ["--test", path.join(evaluatorDir, config.graderName)], {
      cwd: taskDir,
      encoding: "utf8",
      env: { ...process.env, [`${taskName.toUpperCase().replace("-", "")}_RUNTIME_DIR`]: runtimeDir }
    });
    const raw = `${child.stdout || ""}${child.stderr || ""}`;
    const tests = raw.split(/\r?\n/)
      .map((line) => line.match(/^(ok|not ok) \d+ - (.+)$/))
      .filter(Boolean)
      .filter((match) => !match[2].includes(config.graderName))
      .map((match) => ({ name: match[2], status: match[1] === "ok" ? "PASS" : "FAIL" }));
    report = {
      timestamp: new Date().toISOString(),
      task: taskName,
      candidate: absoluteCandidate,
      candidateSha256: hash(absoluteCandidate),
      stagedCandidateSha256: hash(path.join(candidateStageDir, config.candidateName)),
      grader: graderSource,
      graderSha256: hash(graderSource),
      exitCode: child.status,
      infrastructureError: child.error ? child.error.message : tests.length === 0 ? "No test results were produced" : null,
      tests,
      rawOutput: raw
    };
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
  const absoluteOutput = path.resolve(rootDir, outputDir);
  fs.mkdirSync(absoluteOutput, { recursive: true });
  fs.writeFileSync(path.join(absoluteOutput, "result.json"), JSON.stringify({ ...report, rawOutput: undefined }, null, 2));
  fs.writeFileSync(path.join(absoluteOutput, "raw-output.txt"), report.rawOutput);
  fs.writeFileSync(path.join(absoluteOutput, "REPORT.md"), [
    `# Candidate grade: ${taskName}`,
    "",
    `- Timestamp: ${report.timestamp}`,
    `- Candidate SHA-256: \`${report.candidateSha256}\``,
    `- Staged candidate SHA-256: \`${report.stagedCandidateSha256}\``,
    `- Grader SHA-256: \`${report.graderSha256}\``,
    `- Exit code: ${report.exitCode}`,
    `- Infrastructure error: ${report.infrastructureError || "None"}`,
    "",
    "| Test | Result |",
    "|---|---|",
    ...report.tests.map((test) => `| ${test.name} | ${test.status} |`)
  ].join("\n") + "\n");
  console.log(JSON.stringify({ ...report, rawOutput: undefined }, null, 2));
  if (report.infrastructureError) process.exitCode = 2;
}

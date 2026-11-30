const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const childProcess = require("node:child_process");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const archive = path.join(dist, "TransactionSafe-Eval-submission.zip");
fs.mkdirSync(dist, { recursive: true });
if (fs.existsSync(archive)) fs.unlinkSync(archive);
const staging = fs.mkdtempSync(path.join(os.tmpdir(), "transactionsafe-package-"));
const excludedDirectories = new Set(["node_modules", ".git", "dist"]);
function shouldCopy(relativePath, entry) {
  const parts = relativePath.split(path.sep);
  if (parts.some((part) => excludedDirectories.has(part))) return false;
  const name = path.basename(relativePath);
  if (entry.isFile() && (name === ".env" || name.startsWith(".env."))) return false;
  return true;
}
fs.cpSync(root, staging, {
  recursive: true,
  filter: (source) => {
    const relative = path.relative(root, source);
    return relative === "" || shouldCopy(relative, fs.statSync(source));
  }
});
const command = `Compress-Archive -Path "${staging}\\*" -DestinationPath "${archive}" -Force`;
const result = childProcess.spawnSync(process.env.ComSpec, ["/c", "powershell", "-NoProfile", "-Command", command], {
  cwd: root,
  encoding: "utf8"
});
fs.rmSync(staging, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
if (result.status !== 0) {
  console.error(result.stderr || "Archive creation failed");
  process.exitCode = 1;
} else {
  const stat = fs.statSync(archive);
  console.log(`Created ${archive}`);
  console.log(`Size: ${stat.size} bytes`);
  if (stat.size >= 50 * 1024 * 1024) {
    console.error("Archive exceeds the 50 MB submission limit.");
    process.exitCode = 1;
  } else {
    console.log("Archive is under the 50 MB submission limit.");
  }
}

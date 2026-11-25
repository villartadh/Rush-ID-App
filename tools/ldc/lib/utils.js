const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function sha256Buffer(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function sha256File(filePath) {
  return sha256Buffer(fs.readFileSync(filePath));
}

function walkFiles(rootDir) {
  const out = [];
  if (!fs.existsSync(rootDir)) return out;
  const visit = (dir) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) visit(abs);
      else if (entry.isFile()) out.push(abs);
    }
  };
  visit(rootDir);
  return out;
}

function writeJsonAtomic(filePath, value) {
  ensureDir(path.dirname(filePath));
  const temp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(temp, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  fs.renameSync(temp, filePath);
}

function safeId(prefix = 'SESSION') {
  const now = new Date();
  const stamp = now.toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
  return `${prefix}-${stamp}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

function sanitizeText(text, projectRoot) {
  let output = String(text ?? '');
  if (projectRoot) {
    const escaped = String(projectRoot).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    output = output.replace(new RegExp(escaped, 'gi'), '<PROJECT_ROOT>');
  }
  for (const sensitivePath of [os.homedir(), os.tmpdir()]) {
    if (!sensitivePath) continue;
    const escapedPath = String(sensitivePath).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    output = output.replace(new RegExp(escapedPath, 'gi'), sensitivePath === os.homedir() ? '<USER_HOME>' : '<TEMP_DIR>');
  }
  output = output
    .replace(/(api[_-]?key|token|secret|password|passwd|authorization)\s*[:=]\s*[^\s"']+/gi, '$1=<REDACTED>')
    .replace(/Bearer\s+[A-Za-z0-9._~+\/-]+=*/gi, 'Bearer <REDACTED>');
  return output;
}

function relativePosix(root, filePath) {
  return path.relative(root, filePath).split(path.sep).join('/');
}

module.exports = {
  ensureDir,
  sha256Buffer,
  sha256File,
  walkFiles,
  writeJsonAtomic,
  safeId,
  sanitizeText,
  relativePosix
};

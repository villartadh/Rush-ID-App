const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');

for (const rel of [
  'docs/releases/v0.12.77/legacy-records/APP-BRIEF-v0.12.77.md',
  'docs/releases/v0.12.77/legacy-records/RELEASE-NOTES-v0.12.77.md',
  'docs/releases/v0.12.77/legacy-records/UI-ACCEPTANCE-CHECKLIST-v0.12.77.md',
  'docs/releases/v0.12.77/legacy-records/TEST-REPORT-v0.12.77.md',
  'docs/releases/v0.12.77/legacy-records/USER-MANUAL-v0.12.77.md',
  'docs/releases/v0.12.77/legacy-records/USER-MANUAL-v0.12.77.pdf',
  'docs/releases/v0.12.77/legacy-records/IMRAD-TECHNICAL-REPORT-v0.12.77.md',
  'docs/releases/v0.12.77/legacy-records/IMRAD-TECHNICAL-REPORT-v0.12.77.pdf',
  'docs/releases/v0.12.77/legacy-records/LDC-v0.12.77.md',
  'SOURCE-MANIFEST-v0.12.77.json'
]) assert(fs.existsSync(path.join(root, rel)), `missing historical v0.12.77 release artifact: ${rel}`);

// Historical manifests are immutable evidence of the source that shipped in that release.
// Later working trees must not be compared byte-for-byte to an earlier manifest.
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'SOURCE-MANIFEST-v0.12.77.json'), 'utf8'));
assert.strictEqual(manifest.release, '0.12.77');
assert(manifest.fileCount > 400);
assert(Array.isArray(manifest.files) && manifest.files.length === manifest.fileCount);
assert(!manifest.files.some((item) => /^(?:node_modules|\.ldc|\.face-engine)\//.test(item.path)));
for (const item of manifest.files) {
  assert.strictEqual(typeof item.path, 'string');
  assert.match(item.sha256, /^[a-f0-9]{64}$/i);
  assert(Number.isInteger(item.bytes) && item.bytes >= 0);
}
console.log(`PASS: v0.12.77 historical packaging manifest remains valid evidence for ${manifest.fileCount} shipped source files; live hash verification belongs to the current release manifest`);

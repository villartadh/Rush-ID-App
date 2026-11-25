const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const historicalGuide = fs.readFileSync(path.join(root, 'docs', 'releases', 'v0.12.75', 'legacy-records', 'LDC-v0.12.75.md'), 'utf8');
assert(historicalGuide.includes('Candidate is v0.12.75'));
const required = [
  'docs/releases/v0.12.75/legacy-records/LDC-v0.12.75.md',
  'docs/history/ldc/LDC-v0.12.74.md',
  'docs/releases/v0.12.75/legacy-records/APP-BRIEF-v0.12.75.md',
  'docs/releases/v0.12.75/legacy-records/RELEASE-NOTES-v0.12.75.md',
  'docs/releases/v0.12.75/legacy-records/UI-ACCEPTANCE-CHECKLIST-v0.12.75.md',
  'docs/releases/v0.12.75/legacy-records/TEST-REPORT-v0.12.75.md',
  'docs/releases/v0.12.75/legacy-records/USER-MANUAL-v0.12.75.md',
  'docs/releases/v0.12.75/legacy-records/USER-MANUAL-v0.12.75.pdf',
  'docs/releases/v0.12.75/legacy-records/IMRAD-TECHNICAL-REPORT-v0.12.75.md',
  'docs/releases/v0.12.75/legacy-records/IMRAD-TECHNICAL-REPORT-v0.12.75.pdf',
  'FRESH-INSTALL-GUIDE.md',
  'HANDOFF_SNAPSHOT.md'
];
for (const rel of required) {
  assert(fs.existsSync(path.join(root, rel)), `distributed release content missing: ${rel}`);
}
const preflight = fs.readFileSync(path.join(root, 'tools', 'pilot-preflight-v0.12.75.js'), 'utf8');
assert(preflight.includes("docs/releases/LDC-v0.12.75.md") || preflight.includes("docs/releases/v0.12.75/legacy-records/LDC-v0.12.75.md"));
assert(preflight.includes("UI-ACCEPTANCE-CHECKLIST-v0.12.75.md") || preflight.includes("docs/releases/v0.12.75/legacy-records/UI-ACCEPTANCE-CHECKLIST-v0.12.75.md"));
console.log('PASS: v0.12.75 release packaging contains the current canonical LDC guide and all required version-matched release records');

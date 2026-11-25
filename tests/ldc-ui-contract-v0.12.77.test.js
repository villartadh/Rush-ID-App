const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const gate = fs.readFileSync(path.join(root, 'tools', 'ldc', 'lib', 'gate-runner.js'), 'utf8');
const guide = fs.readFileSync(path.join(root, 'docs', 'releases', 'v0.12.77', 'legacy-records', 'LDC-v0.12.77.md'), 'utf8');
const notes = fs.readFileSync(path.join(root, 'docs/releases/v0.12.77/legacy-records/RELEASE-NOTES-v0.12.77.md'), 'utf8');

// Historical v0.12.77 identity belongs to its immutable release guide.
assert(notes.includes('Backup Validation Path + Evidence Metadata + Settings UI Hotfix'));
assert(guide.includes('Accepted rollback baseline: v0.12.75'));
assert.match(guide, /Create Backup.*Validate Backup/i);
assert.match(guide, /Settings/i);

// Later live gates must continue carrying the v0.12.77 regression cells even as the active candidate/baseline advances.
assert(gate.includes('v0.12.77 backup validation path regression'));
assert(gate.includes('v0.12.77 backup Settings UI regression'));
assert(gate.includes('v0.12.77 evidence baseline regression'));
console.log('PASS: v0.12.77 historical LDC identity/baseline are preserved and later gates continue its backup-path, evidence-metadata, and Settings UI regressions');

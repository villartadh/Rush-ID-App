const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const { HISTORICAL_MANIFEST_PATH } = require(path.join(root, 'tools', 'ldc', 'lib', 'protected-contracts.js'));

assert(Number(pkg.version.split('.')[2]) >= 70, `v0.12.70-or-newer package version expected; found ${pkg.version}`);
assert.strictEqual(pkg.scripts.ldc, 'electron tools/ldc/main.cjs');
assert.strictEqual(pkg.scripts['ldc:gate'], 'node tools/ldc/gate-cli.js');
assert.strictEqual(pkg.scripts['ldc:gate:full'], 'node tools/ldc/gate-cli.js --full');
assert.strictEqual(pkg.scripts['ldc:support'], 'node tools/ldc/support-archive-cli.js');
assert.match(pkg.scripts.test, /npm run test:v0\.12\.70/);
assert(fs.existsSync(path.join(root, 'tools', 'pilot-preflight-v0.12.70.js')), 'historical v0.12.70 preflight fixture must remain present');

const baseline = JSON.parse(fs.readFileSync(HISTORICAL_MANIFEST_PATH, 'utf8'));
assert.strictEqual(baseline.acceptedBaseline, '0.12.69');
assert.strictEqual(baseline.scope, 'src/');
assert(baseline.fileCount > 40, 'historical protected baseline should inventory the v0.12.69 production src tree');

const required = [
  'tools/ldc/main.cjs',
  'tools/ldc/preload.cjs',
  'tools/ldc/index.html',
  'tools/ldc/styles.css',
  'tools/ldc/renderer.js',
  'tools/ldc/gate-cli.js',
  'tools/ldc/support-archive-cli.js',
  'tools/ldc/lib/gate-runner.js',
  'tools/ldc/lib/session-store.js',
  'tools/ldc/lib/support-archive.js',
  'tools/ldc/lib/protected-contracts.js',
  'tools/ldc/lib/zip-store.js',
  'tools/ldc/protected-baseline-v0.12.69.json',
  'docs/history/release-notes/RELEASE-NOTES-v0.12.70.md',
  'docs/history/acceptance-checklists/UI-ACCEPTANCE-CHECKLIST-v0.12.70.md',
  'TRACEABILITY_MATRIX.md',
  'docs/history/app-briefs/APP-BRIEF-v0.12.70.md',
  'docs/history/ldc/LDC-v0.12.70.md',
  'docs/history/imrad/IMRAD-TECHNICAL-REPORT-v0.12.70.md',
  'docs/history/manuals/USER-MANUAL-v0.12.70.md'
];
for (const rel of required) assert(fs.existsSync(path.join(root, rel)), `missing ${rel}`);

const v69Test = fs.readFileSync(path.join(root, 'tests', 'final-ui-freeze-quality-accessibility-v0.12.69.test.js'), 'utf8');
assert.match(v69Test, /v0\.12\.69-or-newer package version expected/);
assert.doesNotMatch(v69Test, /assert\.strictEqual\(pkg\.version, '0\.12\.69'\)/);

console.log('PASS: v0.12.70 LDC Foundation historical artifacts remain present; later product releases may authorize explicitly scoped production changes without rewriting this historical fixture');

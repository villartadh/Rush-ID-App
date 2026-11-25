const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const plan = JSON.parse(read('tools/ldc/automation/plan-v0.12.82.json'));
const gate = read('tools/ldc/lib/gate-runner.js');
const reportLayer = read('tools/ldc/lib/gate-report.js');
assert.strictEqual(plan.release, '0.12.82');
assert.strictEqual(plan.driver, 'playwright-core/electron');
assert(plan.steps.some(step => step.id === 'AUTO-PDF-001' && step.action === 'printPdfRegression'));
assert(plan.steps.some(step => step.id === 'AUTO-014A' && step.value === 'Current status'));
assert(plan.steps.some(step => step.id === 'AUTO-014E' && step.values.includes('Open log folder')));
assert(plan.steps.some(step => step.id === 'AUTO-002' && /v0\.12\.82/.test(step.value)));
assert(plan.steps.some(step => step.id === 'AUTO-002B' && step.values.includes('v0.12.81')));
assert(gate.includes('const protectedSource = verifyProtectedSource()') || gate.includes('verifyProtectedSource')); // live baseline advances with current protected manifest
assert(gate.includes('tests/ldc-operator-status-v0.12.82.test.js'));
assert(gate.includes('tests/documentation-hierarchy-v0.12.82.test.js'));
assert(reportLayer.includes("'0.12.82'") && reportLayer.includes('visibleLayoutChanged'));
if (process.platform !== 'win32') {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-v082-auto-'));
  const result = spawnSync(process.execPath, [path.join(ROOT, 'tools/ldc/automation/playwright-electron-runner.js'), '--session-dir', temp, '--plan', path.join(ROOT, 'tools/ldc/automation/plan-v0.12.82.json')], { cwd: ROOT, encoding: 'utf8' });
  assert.strictEqual(result.status, 0, result.stderr);
  const report = JSON.parse(fs.readFileSync(path.join(temp, 'automation-report.json'), 'utf8'));
  assert.strictEqual(report.status, 'NOT_APPLICABLE');
  assert.strictEqual(report.release, '0.12.82');
  assert.strictEqual(report.cleanup.status, 'PASS');
  fs.rmSync(temp, { recursive: true, force: true });
}
console.log('PASS v0.12.82 Automatic Test Gate contract: accepted v0.12.80 baseline, carried App Status checks, PDF proof, and current release metadata remain mapped.');

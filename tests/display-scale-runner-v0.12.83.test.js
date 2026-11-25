const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const runner = fs.readFileSync(path.join(ROOT, 'tools/ldc/lib/display-scaling-runner.js'), 'utf8');
const smoke = fs.readFileSync(path.join(ROOT, 'tools/ldc/automation/display-scale-smoke-runner.js'), 'utf8');
const reportLayer = fs.readFileSync(path.join(ROOT, 'tools/ldc/lib/gate-report.js'), 'utf8');

assert(runner.includes('beginRecoveryState(originalSnapshot'));
assert(runner.includes('startGuardian()'));
assert(runner.includes('finally'));
assert(runner.includes('setScale(originalPercent)') || runner.includes('restoreScale(screenApi, originalPercent'), 'historical v0.12.83 restoration contract must remain implemented');
assert(runner.includes('waitForScale(screenApi, originalPercent') || runner.includes('restoreScale(screenApi, originalPercent'), 'historical v0.12.83 restoration verification contract must remain implemented');
assert(runner.includes('captureLdcEvidence'));
assert(runner.includes('runAppScaleSmoke'));
const schemaVersions = [...runner.matchAll(/schemaVersion:\s*(\d+)/g)].map(m => Number(m[1]));
assert(schemaVersions.some(v => v >= 3), 'historical v0.12.83 display-scaling report schema must remain compatible at version 3 or later');
assert(smoke.includes("page.locator('#toggleDiagnostics')"));
assert(smoke.includes('window.devicePixelRatio'));
assert(smoke.includes('horizontal-clipping') && smoke.includes('horizontal-overflow'));
assert(smoke.includes("'monitorStatusTitle'"));
assert(reportLayer.includes("'0.12.83'") && reportLayer.includes('Display Scaling Test All & Restore'));

if (process.platform !== 'win32') {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-scale-smoke-'));
  const result = spawnSync(process.execPath, [path.join(ROOT, 'tools/ldc/automation/display-scale-smoke-runner.js'), '--session-dir', temp, '--target-percent', '125'], { cwd: ROOT, encoding: 'utf8' });
  assert.strictEqual(result.status, 0, result.stderr);
  const report = JSON.parse(fs.readFileSync(path.join(temp, 'display-scaling/125/app-scale-report.json'), 'utf8'));
  assert.strictEqual(report.status, 'NOT_APPLICABLE');
  fs.rmSync(temp, { recursive: true, force: true });
}
console.log('PASS v0.12.83 display scale runner contract: native per-scale LDC/App Status evidence and mandatory restoration are mapped; non-Windows execution is explicitly not applicable.');

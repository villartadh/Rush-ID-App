const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const pkg = JSON.parse(read('package.json'));
const lock = JSON.parse(read('package-lock.json'));
const plan = JSON.parse(read('tools/ldc/automation/plan-v0.12.78.json'));
const runner = read('tools/ldc/automation/playwright-electron-runner.js');
const main = read('src/main.js');
const gate = read('tools/ldc/lib/gate-runner.js');
const session = read('tools/ldc/lib/session-store.js');
const support = read('tools/ldc/lib/support-archive.js');

const currentParts = pkg.version.split('.').map(Number);
assert(currentParts[0] === 0 && currentParts[1] === 12 && currentParts[2] >= 78, 'v0.12.78-or-newer current package expected');
assert.strictEqual(pkg.devDependencies['playwright-core'], '1.63.0');
assert.strictEqual(lock.packages['node_modules/playwright-core'].version, '1.63.0');
assert.strictEqual(lock.packages['node_modules/playwright-core'].integrity, 'sha512-rYCsBF/M5HjUch52bbtVONEFjv6Xu8sm8h72dNlR5bzIE1fvC/bxgspzkjSfU+MweEMmPM8KJebG6nnyxo5mCg==');
assert.strictEqual(plan.release, '0.12.78');
assert.strictEqual(plan.driver, 'playwright-core/electron');
assert(plan.steps.length >= 18, 'automatic plan should cover a meaningful renderer journey');
assert(plan.steps.every(step => !['fill','type'].includes(step.action)), 'v0.12.78 automation must not type customer/protected values');
assert(plan.pendingHuman.some(item => /physical printer/i.test(item)), 'physical print must remain pending human');
assert(plan.pendingHuman.some(item => /Windows native/i.test(item)), 'native dialogs must remain separate');

assert(runner.includes("require.resolve('playwright-core'"), 'runner must use real playwright-core');
assert(runner.includes('_electron.launch'), 'runner must use Playwright Electron launch');
assert(runner.includes('context.tracing.start'), 'runner must capture a Playwright trace');
assert(runner.includes('page.screenshot'), 'runner must capture per-step screenshots');
assert(runner.includes('RUSH_ID_AUTOMATION_USER_DATA'), 'runner must isolate test userData');
assert(runner.includes('<REDACTED_PRINTABLE>'), 'runner must redact printable key content');
assert(runner.includes("fs.rmSync(sandboxUserData"), 'runner must clean its run-owned sandbox');
assert(main.includes('RUSH_ID_AUTOMATION_USER_DATA'));
assert(main.indexOf('app.setPath("userData"') < main.indexOf('app.requestSingleInstanceLock()'), 'automation isolation must happen before single-instance lock');
assert(read('docs/releases/v0.12.78/legacy-records/APP-BRIEF-v0.12.78.md').includes('**Accepted baseline:** v0.12.77'), 'historical v0.12.78 brief must preserve its accepted baseline');
assert(gate.includes('automaticJourney'));
assert(gate.includes('Playwright Electron automatic journey'));
assert(session.includes("printableKeys: 'redacted'"));
assert(session.includes('automationInteractions'));
assert(support.includes('Visual evidence was captured and must be reviewed'));
assert(support.includes('OPERATOR_REVIEW_APPROVED'));

const { sanitizeInteraction } = require(path.join(ROOT, 'tools/ldc/lib/session-store.js'));
assert.strictEqual(sanitizeInteraction({ key: 'a' }).key, '<PRINTABLE-KEY-REDACTED>');
assert.strictEqual(sanitizeInteraction({ key: 'Escape' }).key, 'Escape');
assert.strictEqual(sanitizeInteraction({ typedValue: 'PRIVATE' }).typedValue, '<REDACTED>');

// On a non-Windows engineering host, the real runner must settle honestly as NOT_APPLICABLE without requiring Playwright to be installed.
if (process.platform !== 'win32') {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-v078-auto-'));
  const result = spawnSync(process.execPath, [path.join(ROOT, 'tools/ldc/automation/playwright-electron-runner.js'), '--session-dir', temp, '--plan', path.join(ROOT, 'tools/ldc/automation/plan-v0.12.78.json')], { cwd: ROOT, encoding: 'utf8' });
  assert.strictEqual(result.status, 0, result.stderr);
  const report = JSON.parse(fs.readFileSync(path.join(temp, 'automation-report.json'), 'utf8'));
  assert.strictEqual(report.status, 'NOT_APPLICABLE');
  assert.strictEqual(report.cleanup.status, 'PASS');
  fs.rmSync(temp, { recursive: true, force: true });
}

console.log('PASS v0.12.78 Playwright Automatic Test Gate contract: Electron UI automation, isolated userData, trace/screenshots, safe interaction evidence, visual-review gating, and verified cleanup are defined without capturing typed customer data.');

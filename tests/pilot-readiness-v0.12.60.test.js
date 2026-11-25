const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { runPreflight, EXPECTED } = require('../tools/pilot-preflight-v0.12.60.js');

const root = path.join(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const checklist = fs.readFileSync(path.join(root, 'docs', 'history', 'acceptance', 'PILOT-ACCEPTANCE-CHECKLIST-v0.12.60.md'), 'utf8');
const recovery = fs.readFileSync(path.join(root, 'docs', 'history', 'acceptance', 'PILOT-RECOVERY-RUNBOOK-v0.12.60.md'), 'utf8');
const releaseNotes = fs.readFileSync(path.join(root, 'docs', 'history', 'release-notes', 'RELEASE-NOTES-v0.12.60.md'), 'utf8');

const versionMatch = String(pkg.version).match(/^(\d+)\.(\d+)\.(\d+)$/);
assert(versionMatch, 'semantic package version expected');
const [, major, minor, patch] = versionMatch.map(Number);
assert.ok(major === 0 && minor === 12 && patch >= 60, 'v0.12.60-or-newer package version expected');
assert.strictEqual(pkg.devDependencies.electron, '44.2.0', 'Electron 44.2.0 must remain exact-pinned');
assert(fs.existsSync(path.join(root, 'tools', 'pilot-preflight-v0.12.60.js')), 'v0.12.60 pilot preflight tool must remain available');
assert.strictEqual(pkg.scripts['test:v0.12.60'], 'node tests/pilot-readiness-v0.12.60.test.js');
assert(pkg.scripts.test.includes('npm run test:v0.12.60'), 'full suite must include pilot-readiness test');
assert.strictEqual(EXPECTED.appVersion, '0.12.60');
assert.strictEqual(EXPECTED.electron, '44.2.0');

if (pkg.version === EXPECTED.appVersion) {
  const report = runPreflight();
  assert.strictEqual(report.status, 'PASS', 'source-tree pilot preflight must have no required failures');
  assert.strictEqual(report.failCount, 0, 'pilot preflight required failure count');
  const requiredIds = [
    'app-version', 'node-runtime', 'electron-pin',
    'security-context-isolation', 'security-node-integration', 'security-sandbox', 'preload-isolation',
    'layout-six-up', 'layout-nine-up', 'print-profile', 'print-raster-contract', 'reprint-gate',
    'diagnostic-monitor', 'temp-write'
  ];
  for (const id of requiredIds) {
    const result = report.results.find(item => item.id === id);
    assert(result, `missing preflight result ${id}`);
    assert.strictEqual(result.status, 'PASS', `${id} must PASS: ${result.detail}`);
  }
  const advisoryIds = report.results.filter(item => item.status === 'ADVISORY').map(item => item.id).sort();
  for (const id of advisoryIds) {
    assert(['electron-installed', 'modnet-model', 'yunet-model'].includes(id), `unexpected advisory: ${id}`);
  }
}

assert.match(checklist, /Six 2×2 photos produce one 4×6 sheet/);
assert.match(checklist, /Nine 2×2 photos produce two 4×6 sheets/);
assert.match(checklist, /1800×1200 pixels at 300 DPI/);
assert.match(checklist, /History → Reprint restores source\/processed assets and routes to Step 3 first/);
assert.match(checklist, /Diagnostic Monitor remains available throughout the test/);
assert.match(checklist, /immediate rollback release/);
assert.match(recovery, /last accepted release/i);
assert.match(releaseNotes, /Accepted live-Windows rollback baseline:\*\* v0\.12\.59/i);
assert.match(recovery, /npm run pilot:preflight:full/);
assert.match(releaseNotes, /^# Rush ID Maker v0\.12\.60 — Pilot Acceptance & Operational Hardening/m);

console.log('PASS: v0.12.60 pilot acceptance / operational hardening preflight and documentation contracts');
if (pkg.version === EXPECTED.appVersion) { const report = runPreflight(); console.log(`  preflight: ${report.results.filter(item => item.status === 'PASS').length} required/source checks PASS; ${report.advisoryCount} clean-source advisories`); }

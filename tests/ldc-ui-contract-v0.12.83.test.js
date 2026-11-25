const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const historicalDossier = fs.readFileSync(path.join(ROOT, 'docs/releases/v0.12.83/RELEASE-DOSSIER-v0.12.83.md'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'tools/ldc/index.html'), 'utf8');
const renderer = fs.readFileSync(path.join(ROOT, 'tools/ldc/renderer.js'), 'utf8');
const preload = fs.readFileSync(path.join(ROOT, 'tools/ldc/preload.cjs'), 'utf8');
const main = fs.readFileSync(path.join(ROOT, 'tools/ldc/main.cjs'), 'utf8');
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/ldc/automation/plan-v0.12.83.json'), 'utf8'));
assert.strictEqual(plan.release, '0.12.83');

// Preserve the accepted one-click LDC/operator-status contract.
for (const text of [
  'Run One-Click Automatic Test',
  'Print-to-PDF proof',
  'OPERATOR STATUS',
  'Technical logs, commands, paths, process details, hashes, and test internals are captured automatically in the background',
]) {
  assert(html.includes(text), `missing existing LDC contract text: ${text}`);
}
assert(!html.includes('<pre id="monitor"'), 'raw technical monitor must remain hidden from the everyday operator UI');
assert(renderer.includes('runGate(false, true)'), 'one-click automatic test action must remain available');
assert(/accepted baseline.*v0\.12\.80/i.test(historicalDossier), 'historical candidate dossier must record the then-accepted v0.12.80 baseline');

// New v0.12.83 native Windows display-scaling controls.
for (const text of [
  'Automatic 100% / 125% / 150% test',
  'Test 100%',
  'Test 125%',
  'Test 150%',
  'Test All &amp; Restore',
  'Restore Original Scale',
]) {
  assert(html.includes(text), `missing v0.12.83 display-scaling control: ${text}`);
}
for (const id of [
  'testScale100', 'testScale125', 'testScale150', 'testScaleAll',
  'cancelScaleTest', 'restoreScaleNow', 'displayScaleCurrent',
  'displayScaleOriginal', 'displayScaleResult',
]) {
  assert(html.includes(`id="${id}"`), `missing display-scaling element: ${id}`);
}
assert(renderer.includes('runScaleTargets([100,125,150])'), 'Test All must request all three required scales');
assert(renderer.includes('Original setting will be restored'), 'operator must be told that the original setting is restored');
assert(preload.includes('runDisplayScaling') && preload.includes('cancelDisplayScaling') && preload.includes('restoreDisplayScaling'), 'preload bridge must expose scale controls');
assert(main.includes("ipcMain.handle('ldc:run-display-scaling'"), 'main process must expose scale test IPC');
assert(main.includes('activeGate || activeScaling'), 'normal gate and native scaling gate must be mutually exclusive');
assert(main.includes('restoreFromRecovery(screen'), 'startup recovery must restore interrupted scaling sessions');
assert(main.includes('Wait for the active controlled test to finish or cancel it first.'), 'conflicting app launch must be blocked during either controlled test');

console.log('PASS v0.12.83 LDC UI contract: existing one-click/operator-status behavior is preserved and guarded 100/125/150 Windows scaling controls are integrated without exposing raw engineering logs.');

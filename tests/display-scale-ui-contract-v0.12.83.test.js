const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'tools/ldc/index.html'), 'utf8');
const renderer = fs.readFileSync(path.join(ROOT, 'tools/ldc/renderer.js'), 'utf8');
const preload = fs.readFileSync(path.join(ROOT, 'tools/ldc/preload.cjs'), 'utf8');
const main = fs.readFileSync(path.join(ROOT, 'tools/ldc/main.cjs'), 'utf8');
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/ldc/automation/plan-v0.12.83.json'), 'utf8'));
assert.strictEqual(plan.release, '0.12.83');
assert(plan.planId.includes('v0.12.83'), 'historical v0.12.83 plan identity must remain archived');
for (const text of ['Automatic 100% / 125% / 150% test','Test 100%','Test 125%','Test 150%','Test All &amp; Restore','Restore Original Scale','Return to original setting']) {
  assert(html.includes(text), `missing display-scaling operator control: ${text}`);
}
for (const id of ['testScale100','testScale125','testScale150','testScaleAll','cancelScaleTest','restoreScaleNow','displayScaleCurrent','displayScaleOriginal','displayScaleResult']) {
  assert(html.includes(`id="${id}"`), `missing display-scaling element: ${id}`);
}
assert(renderer.includes('runScaleTargets([100,125,150])'));
assert(renderer.includes('Original setting will be restored'));
assert(renderer.includes('window.ldc.restoreDisplayScaling()'));
assert(preload.includes('runDisplayScaling') && preload.includes('cancelDisplayScaling') && preload.includes('restoreDisplayScaling'));
assert(main.includes("ipcMain.handle('ldc:run-display-scaling'"));
assert(main.includes('restoreFromRecovery(screen'));
assert(main.includes('app.whenReady().then(async () =>'));
console.log('PASS v0.12.83 display scale UI contract: operator controls expose 100/125/150 Test All & Restore with cancellation and startup recovery.');

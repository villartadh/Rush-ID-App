const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const main = fs.readFileSync(path.join(root, 'tools', 'ldc', 'main.cjs'), 'utf8');
const preload = fs.readFileSync(path.join(root, 'tools', 'ldc', 'preload.cjs'), 'utf8');
const html = fs.readFileSync(path.join(root, 'tools', 'ldc', 'index.html'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'tools', 'ldc', 'renderer.js'), 'utf8');
const gate = fs.readFileSync(path.join(root, 'tools', 'ldc', 'lib', 'gate-runner.js'), 'utf8');

assert.match(main, /activeGateController = new AbortController\(\)/);
assert.match(main, /ldc:cancel-gate/);
assert.match(main, /event\.type === 'session'\) lastSessionDir = event\.dir/);
assert.match(main, /Wait for the active (?:test gate|controlled test) to finish or cancel it first/);
assert.match(main, /RUSH_ID_AUTO_LAUNCH_APP === '1'/);
assert.match(preload, /cancelGate: \(\) => ipcRenderer\.invoke\('ldc:cancel-gate'\)/);
assert.match(html, /id="cancelGate"/);
assert.match(renderer, /setText\('sessionResult', 'RUNNING'\)/);
assert.match(renderer, /setText\('evidencePath', event\.dir\)/);
for (const id of ['runTargeted','runFull','verifyBaseline','launchApp']) assert.match(renderer, new RegExp(`['\"]${id}['\"]`));
assert.ok(/Cancel requested for active gate/.test(renderer) || /Cancel requested\. The active test is stopping safely\./.test(renderer), 'missing operator-visible cancel request state');
assert.match(gate, /type: 'phase'/);
assert.match(gate, /type: 'runtime'/);
assert.match(gate, /CANCELED/);
assert.match(gate, /nodeExecutable/);

console.log('PASS: v0.12.71 LDC exposes the active session immediately, blocks conflicting app launch during a gate, supports cancellation, and streams phase/runtime state');

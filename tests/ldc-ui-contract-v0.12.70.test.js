const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const main = fs.readFileSync(path.join(root, 'tools', 'ldc', 'main.cjs'), 'utf8');
const preload = fs.readFileSync(path.join(root, 'tools', 'ldc', 'preload.cjs'), 'utf8');
const html = fs.readFileSync(path.join(root, 'tools', 'ldc', 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'tools', 'ldc', 'styles.css'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'tools', 'ldc', 'renderer.js'), 'utf8');
const gate = fs.readFileSync(path.join(root, 'tools', 'ldc', 'lib', 'gate-runner.js'), 'utf8');
const releaseNotes070 = fs.readFileSync(path.join(root, 'docs', 'history', 'release-notes', 'RELEASE-NOTES-v0.12.70.md'), 'utf8');

assert.match(main, /contextIsolation:\s*true/);
assert.match(main, /nodeIntegration:\s*false/);
assert.match(main, /sandbox:\s*true/);
assert.match(main, /windowsHide:\s*true/);
assert.match(preload, /contextBridge\.exposeInMainWorld\('ldc'/);
assert.doesNotMatch(preload, /require\(['"]\.\.\/\.\.\/src\//);

for (const id of ['launchApp','refreshStatus','verifyBaseline','runTargeted','runFull','supportArchive','clearMonitor','openEvidence','gateRows']) {
  assert.match(html, new RegExp(`id="${id}"`), `missing UI control ${id}`);
}
// v0.12.70 introduced an always-visible LDC monitor. Later releases may replace the raw
// console element with an operator-friendly status surface as long as live gate events
// remain visible and the detailed technical stream is still retained in evidence files.
assert.ok(
  /id="monitor"/.test(html) ||
    (/id="operatorCurrentStatus"/.test(html) && /id="operatorActivityList"/.test(html)),
  'missing LDC monitor/status surface'
);
assert.match(html, /Content-Security-Policy/);
assert.ok(/G0–G7/.test(html) || /DEVELOPMENT GATES/.test(html), 'missing development-gate presentation');
assert.ok(/Automatic Test Gate/i.test(html) || /AUTOMATIC TEST/i.test(html), 'missing automatic-test presentation');
assert.match(html, /Privacy rule:/);
assert.match(css, /@media \(max-width: 1100px\)/);
assert.match(css, /button:focus-visible/);
assert.match(renderer, /window\.ldc\.onGateEvent/);
assert.match(renderer, /runGate\(false(?:,\s*(?:false|true))?\)/);
assert.match(renderer, /runGate\(true(?:,\s*(?:false|true))?\)/);
assert.match(renderer, /createSupportArchive/);
assert.match(gate, /SETUP/);
assert.match(gate, /REGRESSION/);
assert.match(gate, /UI_AUTOMATION/);
assert.match(gate, /CLEANUP/);
assert.match(gate, /PENDING HUMAN/);
// Historical v0.12.70 print scope belongs to its immutable release record, not the mutable current gate wording.
assert.match(releaseNotes070, /physical print is not newly required for this tooling-only release because production `src\/` is unchanged/i);

console.log('PASS: v0.12.70 LDC UI/security/gate contract is present and keeps native/device acceptance explicitly human when automation cannot prove it');

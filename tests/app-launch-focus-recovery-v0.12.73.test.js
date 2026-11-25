const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const main = fs.readFileSync(path.join(root, 'src', 'main.js'), 'utf8');
const ldcMain = fs.readFileSync(path.join(root, 'tools', 'ldc', 'main.cjs'), 'utf8');
const ldcRenderer = fs.readFileSync(path.join(root, 'tools', 'ldc', 'renderer.js'), 'utf8');
const ldcHtml = fs.readFileSync(path.join(root, 'tools', 'ldc', 'index.html'), 'utf8');

assert(/requestSingleInstanceLock\(\)/.test(main), 'main app must acquire a single-instance lock');
assert(/app\.on\("second-instance"/.test(main), 'main app must handle second-instance launch requests');
assert(/mainWindow\.show\(\)/.test(main) && /mainWindow\.focus\(\)/.test(main), 'second-instance must restore/focus the existing window');
assert(!/appChild\s*&&\s*!appChild\.killed/.test(ldcMain), 'LDC must not use ChildProcess.killed as an app-running truth source');
assert(/action:\s*'launch-or-focus-requested'/.test(ldcMain), 'LDC launch must request launch-or-focus every time');
assert(!/alreadyRunning\s*\?\s*'Rush ID Maker already running\.'/i.test(ldcRenderer), 'renderer must not emit the false already-running message');
assert(/Launch \/ Focus Rush ID Maker/.test(ldcHtml), 'LDC button must state launch/focus behavior');
console.log('PASS: v0.12.73 replaces stale child-process already-running detection with deterministic launch-or-focus recovery');

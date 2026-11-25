const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const batchPath = path.join(root, 'START-RUSH-ID-MAKER.bat');
const bootstrapPath = path.join(root, 'tools', 'bootstrap-launch.ps1');
assert(fs.existsSync(batchPath), 'single user-facing launcher missing');
assert(fs.existsSync(bootstrapPath), 'bootstrap helper missing');
const bat = fs.readFileSync(batchPath, 'utf8');
const ps = fs.readFileSync(bootstrapPath, 'utf8');

assert.match(bat, /%~dp0/);
assert.match(bat, /powershell\.exe -NoProfile -ExecutionPolicy Bypass -File "%BOOTSTRAP%"/i);
assert.match(ps, /Require-Command 'node\.exe'/);
assert.match(ps, /Require-Command 'npm\.cmd'/);
assert.match(ps, /node_modules\\\.bin\\electron\.cmd/);
assert.match(ps, /node_modules\\electron\\dist\\electron\.exe/);
assert.match(ps, /npm install/);
assert.match(ps, /run check:runtime/);
assert.match(ps, /install-face-engine\.ps1/);
assert.match(ps, /pilot:preflight/);
assert.match(ps, /RUSH_ID_AUTO_LAUNCH_APP = '1'/);
assert.match(ps, /RUSH_ID_NODE_EXE = \$node\.Source/);
assert.match(ps, /Start-Process -FilePath \$npm\.Source -ArgumentList @\('run','ldc'\)/);
assert.match(ps, /bootstrap-\$Stamp\.log/);

console.log('PASS: v0.12.71 provides one double-clickable launcher with safe first-run setup, preflight, bootstrap diagnostics, LDC startup, and controlled main-app auto-launch');

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.join(__dirname, '..');
const runtimeTools = require('../tools/ldc/lib/runtime-tools');
const { runAutomaticGate } = require('../tools/ldc/lib/gate-runner');

assert.strictEqual(
  runtimeTools.resolveNodeExecutable({
    env: { npm_node_execpath: 'C:\\Program Files\\nodejs\\node.exe' },
    execPath: 'C:\\app\\electron.exe',
    electronVersion: '44.2.0',
    platform: 'win32'
  }),
  'C:\\Program Files\\nodejs\\node.exe'
);
assert.strictEqual(
  runtimeTools.resolveNodeExecutable({
    env: {},
    execPath: 'C:\\app\\electron.exe',
    electronVersion: '44.2.0',
    platform: 'win32'
  }),
  'node.exe'
);
assert.strictEqual(
  runtimeTools.resolveNodeExecutable({
    env: {},
    execPath: '/usr/bin/node',
    electronVersion: undefined,
    platform: 'linux'
  }),
  '/usr/bin/node'
);
assert.strictEqual(runtimeTools.shouldUseShell('npm.cmd', { platform: 'win32' }), true);
assert.strictEqual(runtimeTools.shouldUseShell('node.exe', { platform: 'win32' }), false);

const gateSource = fs.readFileSync(path.join(root, 'tools', 'ldc', 'lib', 'gate-runner.js'), 'utf8');
assert.match(gateSource, /resolveNodeExecutable\(\)/);
assert.doesNotMatch(gateSource, /executeLogged\([^\n]+process\.execPath/);
assert.match(gateSource, /timeoutMs:\s*2 \* 60 \* 1000/);
assert.match(gateSource, /taskkill\.exe/);

(async () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-id-v071-runner-'));
  const previous = process.env.RUSH_ID_NODE_EXE;
  process.env.RUSH_ID_NODE_EXE = 'node-hotfix-fixture';
  const calls = [];
  try {
    const result = await runAutomaticGate({
      sessionRoot: path.join(temp, 'sessions'),
      sessionId: 'LDC-V071-RUNNER-TEST',
      commandRunner: async (command, args) => {
        calls.push({ command, args });
        return { code: 0, stdout: 'PASS fixture', stderr: '', command, args, timedOut: false, canceled: false };
      }
    });
    assert.strictEqual(result.report.overallStatus, 'PENDING HUMAN');
    assert(calls.length >= 5, `expected targeted command calls, found ${calls.length}`);
    for (const call of calls) assert.strictEqual(call.command, 'node-hotfix-fixture');
    assert.strictEqual(result.report.runtime.nodeExecutable, 'node-hotfix-fixture');
  } finally {
    if (previous === undefined) delete process.env.RUSH_ID_NODE_EXE;
    else process.env.RUSH_ID_NODE_EXE = previous;
    fs.rmSync(temp, { recursive: true, force: true });
  }
  console.log('PASS: v0.12.71 LDC resolves a real Node runner inside Electron/Windows, avoids electron.exe for regression scripts, and has bounded process-tree termination');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

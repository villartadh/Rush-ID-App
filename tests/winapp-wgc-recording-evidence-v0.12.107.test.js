const assert = require('assert');
const fs = require('fs');
const path = require('path');

const R = path.resolve(__dirname, '..');
const adapterPath = path.join(R, 'tools/ldc/lib/winapp-ui-automation.js');
const scalingRunnerPath = path.join(R, 'tools/ldc/lib/display-scaling-runner.js');
const smokePath = path.join(R, 'tools/ldc/automation/display-scale-smoke-runner.js');

const adapterSource = fs.readFileSync(adapterPath, 'utf8');
const scalingSource = fs.readFileSync(scalingRunnerPath, 'utf8');
const smokeSource = fs.readFileSync(smokePath, 'utf8');

assert(adapterSource.includes("'ui', 'record', '-w'"), 'Native capture must use exact-HWND WinApp recording.');
assert(adapterSource.includes("'--duration-sec'"), 'WinApp recording must be bounded.');
assert(adapterSource.includes("'--frames'"), 'WinApp recording must emit reviewable frame artifacts.');
assert(adapterSource.includes("'--max-edge', '4096'"), 'Frame evidence must preserve desktop-scale detail.');
assert(adapterSource.includes("mode === 'wgc'"), 'Acceptance must require explicit WGC recording mode.');
assert(adapterSource.includes('findFirstFrame(frameDir)'), 'Adapter must recover a frame artifact from the WGC recording.');
assert(!adapterSource.includes("'ui', 'screenshot', '-w'"), 'Acceptance-critical capture must not infer backend mode from screenshot JSON.');
assert(scalingSource.includes('percent.jpg'), 'LDC scaling visual evidence must use the recording frame artifact.');
assert(smokeSource.includes('percent.jpg'), 'Rush ID Maker scaling visual evidence must use the recording frame artifact.');

const { captureWindowHandle } = require(adapterPath);

(async () => {
  let call = null;
  const capture = await captureWindowHandle('0x1234', path.join(R, '.ldc', 'test-v107.jpg'), {
    allowNonWindows: true,
    verifyFile: false,
    runProcess: async (cmd, args, opts) => {
      call = { cmd, args, opts };
      return {
        code: 0,
        stdout: JSON.stringify({
          mode: 'wgc',
          output: 'test-v107-wgc-proof.mp4',
          frameArtifacts: { status: 'complete' }
        }),
        stderr: ''
      };
    }
  });
  assert.strictEqual(capture.ok, true);
  assert.strictEqual(capture.status, 'CAPTURED_WGC');
  assert.strictEqual(capture.captureMode, 'wgc');
  assert.deepStrictEqual(call.args.slice(0, 4), ['ui', 'record', '-w', '4660']);
  assert(call.args.includes('--frames'));
  assert(call.args.includes('--json'));

  const screenshotJsonShape = await captureWindowHandle('0x1234', path.join(R, '.ldc', 'test-v106-shape.jpg'), {
    allowNonWindows: true,
    verifyFile: false,
    runProcess: async () => ({
      code: 0,
      stdout: JSON.stringify({
        filePath: 'legacy-screenshot.png',
        width: 1920,
        height: 1032,
        processId: 1512,
        windowTitle: 'Rush ID Maker Local Development Control',
        hwnd: 4660
      }),
      stderr: ''
    })
  });
  assert.strictEqual(screenshotJsonShape.ok, false);
  assert.strictEqual(screenshotJsonShape.status, 'WGC_REQUIRED');

  const fallback = await captureWindowHandle('0x1234', path.join(R, '.ldc', 'test-v107-fallback.jpg'), {
    allowNonWindows: true,
    verifyFile: false,
    runProcess: async () => ({ code: 0, stdout: JSON.stringify({ mode: 'printwindow' }), stderr: '' })
  });
  assert.strictEqual(fallback.ok, false);
  assert.strictEqual(fallback.status, 'WGC_REQUIRED');

  console.log('PASS SCALE-107-001: exact-HWND WinApp recording provides explicit WGC-mode evidence.');
  console.log('PASS SCALE-107-002: v0.12.106 screenshot JSON shape is not treated as proof of capture mode.');
  console.log('PASS SCALE-107-003: PrintWindow fallback cannot satisfy native scaling acceptance.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});

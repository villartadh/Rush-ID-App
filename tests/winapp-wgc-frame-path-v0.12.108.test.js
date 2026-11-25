const assert = require('assert');
const fs = require('fs');
const path = require('path');

const R = path.resolve(__dirname, '..');
const adapterPath = path.join(R, 'tools/ldc/lib/winapp-ui-automation.js');
const adapterSource = fs.readFileSync(adapterPath, 'utf8');

assert(adapterSource.includes("result.payload?.frameArtifacts?.directory"), 'Adapter must trust WinApp-reported frameArtifacts.directory.');
assert(adapterSource.includes("path.join(videoParsed.dir, `${videoParsed.name}.frames`)"), 'Fallback frame directory must remove the video extension.');
assert(!adapterSource.includes("const frameDir = `${videoPath}.frames`;"), 'Adapter must not append .frames after .mp4.');

const { captureWindowHandle } = require(adapterPath);

(async () => {
  const tempRoot = path.join(R, '.ldc', `scale-108-path-${process.pid}-${Date.now()}`);
  fs.mkdirSync(tempRoot, { recursive: true });

  try {
    const outputPath = path.join(tempRoot, 'rush-id-maker-100-percent.jpg');
    const videoPath = path.join(tempRoot, 'rush-id-maker-100-percent-wgc-proof.mp4');
    const reportedFrameDir = path.join(tempRoot, 'rush-id-maker-100-percent-wgc-proof.frames');
    const frameLeafDir = path.join(reportedFrameDir, 'frames');
    const reportedFrame = path.join(frameLeafDir, 'frame-000000-t000000000000.jpg');

    const exactWindowsPayload = {
      path: videoPath,
      durationSec: 1,
      fps: 2,
      frames: 2,
      width: 1920,
      height: 1032,
      fileSize: 48721,
      codec: 'h264',
      mode: 'wgc',
      elapsedMs: 1008,
      achievedFps: 1.9841269841269842,
      cadenceRatio: 0.9920634920634921,
      stopReason: 'duration_elapsed',
      frameArtifacts: {
        directory: reportedFrameDir,
        manifest: path.join(reportedFrameDir, 'manifest.json'),
        index: path.join(reportedFrameDir, 'frames.ndjson'),
        format: 'jpeg',
        quality: 85,
        samples: 2,
        images: 1,
        repeatedSamples: 1,
        totalBytes: 125741,
        truncated: false,
        byteLimit: 1073741824
      }
    };

    const capture = await captureWindowHandle('0x8180A', outputPath, {
      allowNonWindows: true,
      videoPath,
      runProcess: async () => {
        fs.mkdirSync(frameLeafDir, { recursive: true });
        fs.writeFileSync(reportedFrame, Buffer.from('v108-wgc-frame'));
        return { code: 0, stdout: JSON.stringify(exactWindowsPayload), stderr: '' };
      }
    });

    assert.strictEqual(capture.ok, true);
    assert.strictEqual(capture.status, 'CAPTURED_WGC');
    assert.strictEqual(capture.captureMode, 'wgc');
    assert.strictEqual(capture.frameDir, reportedFrameDir);
    assert.strictEqual(capture.frameSourcePath, reportedFrame);
    assert(fs.existsSync(outputPath), 'Promoted visual-evidence frame must be created.');
    assert.strictEqual(fs.readFileSync(outputPath, 'utf8'), 'v108-wgc-frame');

    const fallbackOutput = path.join(tempRoot, 'ldc-100-percent.jpg');
    const fallbackVideo = path.join(tempRoot, 'ldc-100-percent-wgc-proof.mp4');
    const fallbackFrameDir = path.join(tempRoot, 'ldc-100-percent-wgc-proof.frames');
    const fallbackFrame = path.join(fallbackFrameDir, 'frames', 'frame-000000-t000000000000.jpg');

    const fallback = await captureWindowHandle('0x231238', fallbackOutput, {
      allowNonWindows: true,
      videoPath: fallbackVideo,
      runProcess: async () => {
        fs.mkdirSync(path.dirname(fallbackFrame), { recursive: true });
        fs.writeFileSync(fallbackFrame, Buffer.from('v108-fallback-frame'));
        return {
          code: 0,
          stdout: JSON.stringify({
            path: fallbackVideo,
            mode: 'wgc',
            frames: 1,
            frameArtifacts: { images: 1 }
          }),
          stderr: ''
        };
      }
    });

    assert.strictEqual(fallback.ok, true);
    assert.strictEqual(fallback.frameDir, fallbackFrameDir);
    assert(!fallback.frameDir.endsWith('.mp4.frames'), 'Fallback frame directory must not include .mp4.frames.');

    console.log('PASS SCALE-108-001: WinApp-reported frameArtifacts.directory is authoritative and promotes a real WGC frame.');
    console.log('PASS SCALE-108-002: fallback frame-artifact path strips the video extension instead of searching *.mp4.frames.');
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});

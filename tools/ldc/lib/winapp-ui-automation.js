const fs = require('fs');
const path = require('path');
const { runProcess } = require('./display-scale-controller');

const PROVIDER = 'microsoft-winapp-cli';
const DEFAULT_COMMAND = process.platform === 'win32' ? 'winapp.exe' : 'winapp';


function nativeHandleHex(bufferLike) {
  if (!bufferLike) return null;
  const buffer = Buffer.from(bufferLike);
  if (!buffer.length) return null;
  let value = 0n;
  for (let i = buffer.length - 1; i >= 0; i -= 1) value = (value << 8n) | BigInt(buffer[i]);
  return `0x${value.toString(16).toUpperCase()}`;
}

function parseJson(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  try { return JSON.parse(raw); } catch {}
  const lines = raw.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    try { return JSON.parse(lines[i]); } catch {}
  }
  return null;
}

function hwndDecimal(handle) {
  if (handle === null || handle === undefined || handle === '') return null;
  try {
    const value = typeof handle === 'bigint'
      ? handle
      : BigInt(String(handle).trim());
    return value > 0n ? value.toString(10) : null;
  } catch {
    return null;
  }
}

function normalizeReportedHwnd(value) {
  if (value === null || value === undefined) return null;
  try {
    const text = String(value).trim();
    if (!text) return null;
    return BigInt(text).toString(10);
  } catch {
    return null;
  }
}

async function invoke(args, options = {}) {
  if (process.platform !== 'win32' && options.allowNonWindows !== true) {
    return { ok: false, status: 'NOT_APPLICABLE', provider: PROVIDER, error: 'Microsoft WinApp UI automation is Windows-only.' };
  }
  const command = options.command || DEFAULT_COMMAND;
  const result = await (options.runProcess || runProcess)(command, args, {
    timeoutMs: options.timeoutMs || 30000,
    cwd: options.cwd,
    env: options.env
  });
  const payload = parseJson(result.stdout);
  return {
    ok: result.code === 0,
    status: result.code === 0 ? 'PASS' : 'FAIL',
    provider: PROVIDER,
    command,
    args,
    exitCode: result.code,
    timedOut: result.code === 124,
    stdout: result.stdout || '',
    stderr: result.stderr || '',
    payload
  };
}

async function probeWinApp(options = {}) {
  const result = await invoke(['--help'], { ...options, timeoutMs: options.timeoutMs || 15000 });
  return { ...result, status: result.ok ? 'AVAILABLE' : result.status };
}

async function inspectWindowHandle(handleHex, options = {}) {
  const hwnd = hwndDecimal(handleHex);
  if (!hwnd) return { ok: false, status: 'INVALID_WINDOW', provider: PROVIDER, error: 'No valid native HWND supplied.' };
  const result = await invoke(['ui', 'inspect', '-w', hwnd, '--json'], { ...options, timeoutMs: options.timeoutMs || 30000 });
  if (!result.ok) return { ...result, hwnd };
  const windows = Array.isArray(result.payload?.windows) ? result.payload.windows : [];
  const matched = windows.find(win => normalizeReportedHwnd(win?.hwnd) === hwnd) || null;
  return {
    ...result,
    ok: Boolean(matched),
    status: matched ? 'WINDOW_VERIFIED' : 'WINDOW_NOT_VERIFIED',
    hwnd,
    matchedWindow: matched ? { hwnd: matched.hwnd, title: matched.title || '', elementCount: Array.isArray(matched.elements) ? matched.elements.length : null } : null
  };
}

function removePathSafe(targetPath) {
  try {
    if (!targetPath || !fs.existsSync(targetPath)) return;
    const stat = fs.statSync(targetPath);
    if (stat.isDirectory()) fs.rmSync(targetPath, { recursive: true, force: true });
    else fs.unlinkSync(targetPath);
  } catch {}
}

function findFirstFrame(frameDir) {
  if (!frameDir || !fs.existsSync(frameDir)) return null;
  const queue = [frameDir];
  while (queue.length) {
    const current = queue.shift();
    let entries = [];
    try { entries = fs.readdirSync(current, { withFileTypes: true }); } catch { continue; }
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) queue.push(full);
      else if (/\.(jpe?g|png)$/i.test(entry.name)) return full;
    }
  }
  return null;
}

async function captureWindowHandle(handleHex, outputPath, options = {}) {
  const hwnd = hwndDecimal(handleHex);
  if (!hwnd) return { ok: false, status: 'INVALID_WINDOW', provider: PROVIDER, error: 'No valid native HWND supplied.' };
  if (!outputPath) return { ok: false, status: 'INVALID_OUTPUT', provider: PROVIDER, error: 'No visual-evidence output path supplied.' };

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  removePathSafe(outputPath);

  const parsed = path.parse(outputPath);
  const videoPath = options.videoPath || path.join(parsed.dir, `${parsed.name}-wgc-proof.mp4`);
  const videoParsed = path.parse(videoPath);
  const defaultFrameDir = path.join(videoParsed.dir, `${videoParsed.name}.frames`);
  removePathSafe(videoPath);
  removePathSafe(defaultFrameDir);

  // WinApp CLI v0.7.0 reports capture mode on `ui record --json`, while the
  // still-image screenshot JSON only guarantees path/dimension metadata.
  // Recording is also fail-closed for WGC initialization; there is no silent
  // PrintWindow fallback on this proof path.
  const durationSec = Number.isFinite(options.durationSec) ? Math.max(1, Math.floor(options.durationSec)) : 1;
  const fps = Number.isFinite(options.fps) ? Math.max(1, Math.floor(options.fps)) : 2;
  const result = await invoke([
    'ui', 'record', '-w', hwnd,
    '--duration-sec', String(durationSec),
    '--fps', String(fps),
    '--max-edge', '4096',
    '--frames',
    '--output', videoPath,
    '--json'
  ], { ...options, timeoutMs: options.timeoutMs || 60000 });

  const reportedFrameDir = String(result.payload?.frameArtifacts?.directory || '').trim();
  const frameDir = reportedFrameDir || defaultFrameDir;

  if (!result.ok) {
    return {
      ...result,
      hwnd,
      outputPath,
      videoPath,
      frameDir,
      captureMode: String(result.payload?.mode || '').toLowerCase() || null,
      wgcRequired: options.requireWgc !== false
    };
  }

  const mode = String(result.payload?.mode || '').toLowerCase();
  const requireWgc = options.requireWgc !== false;
  const modeOk = !requireWgc || mode === 'wgc';
  const frameSourcePath = options.verifyFile === false ? null : findFirstFrame(frameDir);

  let fileOk = options.verifyFile === false;
  if (options.verifyFile !== false && frameSourcePath) {
    try {
      fs.copyFileSync(frameSourcePath, outputPath);
      fileOk = fs.existsSync(outputPath) && fs.statSync(outputPath).size > 0;
    } catch {
      fileOk = false;
    }
  }

  return {
    ...result,
    ok: Boolean(fileOk && modeOk),
    status: fileOk && modeOk ? 'CAPTURED_WGC' : (!modeOk ? 'WGC_REQUIRED' : 'CAPTURE_FRAME_MISSING'),
    hwnd,
    outputPath,
    videoPath,
    frameDir,
    frameSourcePath,
    captureMode: mode || null,
    wgcRequired: requireWgc,
    fileOk,
    evidenceStrategy: 'exact-hwnd-winapp-record-wgc-frame'
  };
}

module.exports = {
  PROVIDER,
  DEFAULT_COMMAND,
  nativeHandleHex,
  parseJson,
  hwndDecimal,
  normalizeReportedHwnd,
  invoke,
  probeWinApp,
  inspectWindowHandle,
  captureWindowHandle
};

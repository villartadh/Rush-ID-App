const path = require('path');
const { ROOT } = require('./protected-contracts');
const { runProcess } = require('./display-scale-controller');

const SCRIPT = path.join(ROOT, 'tools', 'ldc', 'foreground-window.ps1');

function powershellExecutable() {
  return process.platform === 'win32' ? 'powershell.exe' : 'powershell';
}

function nativeHandleHex(bufferLike) {
  if (!bufferLike) return null;
  const buffer = Buffer.from(bufferLike);
  if (!buffer.length) return null;
  let value = 0n;
  for (let i = buffer.length - 1; i >= 0; i -= 1) value = (value << 8n) | BigInt(buffer[i]);
  return `0x${value.toString(16).toUpperCase()}`;
}

function parseResult(stdout) {
  const lines = String(stdout || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    try {
      const value = JSON.parse(lines[i]);
      if (value && typeof value === 'object' && Object.prototype.hasOwnProperty.call(value, 'ok')) return value;
    } catch {}
  }
  return null;
}

async function invoke(action, handleHex = '', options = {}) {
  if (process.platform !== 'win32' && options.allowNonWindows !== true) {
    return { ok: false, status: 'NOT_APPLICABLE', action, error: 'Foreground verification is Windows-only.' };
  }
  const args = ['-NoLogo','-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',SCRIPT,'-Action',action,'-TimeoutMs',String(options.timeoutMs || 3000)];
  if (handleHex) args.push('-WindowHandleHex', handleHex);
  // PowerShell startup + Add-Type compilation can take several seconds on a
  // fresh Windows process. Keep the process budget materially larger than the
  // in-script verification timeout so startup overhead cannot be misreported
  // as a foreground-focus timeout.
  const verificationTimeoutMs = options.timeoutMs || 3000;
  const legacyMinimumMs = Math.max(15000, verificationTimeoutMs + 12000);
  // v0.12.105: Windows PowerShell cold start + Add-Type compilation can exceed the older
  // 15-17 second outer budget on real operator systems. Preserve the historical minimum,
  // but allow up to 45 seconds before classifying the helper process itself as timed out.
  const processBudgetMs = options.processTimeoutMs || Math.max(45000, legacyMinimumMs);
  const result = await (options.runProcess || runProcess)(powershellExecutable(), args, { timeoutMs: processBudgetMs });
  const parsed = parseResult(result.stdout);
  if (parsed) return { ...parsed, exitCode: result.code, stderr: result.stderr || '' };
  return { ok: false, status: 'ERROR', action, exitCode: result.code, error: (result.stderr || result.stdout || 'Foreground verifier returned no structured result.').trim() };
}

async function verifyForegroundHandle(handleHex, options = {}) {
  if (!handleHex) return { ok: false, status: 'INVALID_WINDOW', error: 'No native window handle supplied.' };
  return invoke('Verify', handleHex, options);
}

async function focusAndVerifyHandle(handleHex, options = {}) {
  if (!handleHex) return { ok: false, status: 'INVALID_WINDOW', error: 'No native window handle supplied.' };
  return invoke('Focus', handleHex, options);
}

async function observeForeground(options = {}) {
  return invoke('Get', '', options);
}

module.exports = { SCRIPT, nativeHandleHex, parseResult, verifyForegroundHandle, focusAndVerifyHandle, observeForeground };

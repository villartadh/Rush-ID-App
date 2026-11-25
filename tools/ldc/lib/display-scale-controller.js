const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { ROOT } = require('./protected-contracts');
const { resolveNodeExecutable } = require('./runtime-tools');
const { writeJsonAtomic } = require('./utils');

const TARGETS = [100, 125, 150];
const SCRIPT = path.join(ROOT, 'tools', 'ldc', 'display-scale-uia.ps1');
const GUARDIAN = path.join(ROOT, 'tools', 'ldc', 'display-scale-guardian.js');
const RECOVERY_DIR = path.join(ROOT, '.ldc', 'recovery');
const RECOVERY_FILE = path.join(RECOVERY_DIR, 'display-scale-session.json');

function normalizePercent(value) {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n >= 50 && n <= 500 ? n : null;
}

function percentFromScaleFactor(scaleFactor) {
  return normalizePercent(Number(scaleFactor) * 100);
}

function isTargetPercent(value) {
  return TARGETS.includes(normalizePercent(value));
}

function powershellExecutable() {
  return process.platform === 'win32' ? 'powershell.exe' : 'powershell';
}

function runProcess(command, args, options = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: options.cwd || ROOT,
      windowsHide: true,
      shell: false,
      env: { ...process.env, ...(options.env || {}) }
    });
    let stdout = '';
    let stderr = '';
    let settled = false;
    const timeoutMs = options.timeoutMs || 20000;
    const timer = setTimeout(() => {
      if (settled) return;
      try { child.kill(); } catch {}
      settled = true;
      resolve({ code: 124, stdout, stderr: `${stderr}\nTimed out after ${timeoutMs} ms.` });
    }, timeoutMs);
    child.stdout?.on('data', chunk => { stdout += chunk.toString(); });
    child.stderr?.on('data', chunk => { stderr += chunk.toString(); });
    child.on('error', error => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ code: -1, stdout, stderr: `${stderr}\n${error.message}` });
    });
    child.on('close', code => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ code: Number.isInteger(code) ? code : -1, stdout, stderr });
    });
  });
}

function parseControllerResult(stdout) {
  const lines = String(stdout || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    try {
      const value = JSON.parse(lines[i]);
      if (value && typeof value === 'object' && Object.prototype.hasOwnProperty.call(value, 'ok')) return value;
    } catch {}
  }
  return null;
}

async function invokeScaleUi(action, targetPercent, options = {}) {
  const percent = normalizePercent(targetPercent);
  if (!percent) return { ok: false, status: 'ERROR', error: 'Invalid display scale percentage.' };
  if (process.platform !== 'win32' && options.allowNonWindows !== true) {
    return { ok: false, status: 'NOT_APPLICABLE', error: 'Native Windows display scaling is available only on Windows.' };
  }
  const args = ['-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', SCRIPT, '-Action', action, '-TargetPercent', String(percent)];
  const result = await (options.runProcess || runProcess)(powershellExecutable(), args, { timeoutMs: options.timeoutMs || 20000 });
  const parsed = parseControllerResult(result.stdout);
  if (parsed) return { ...parsed, exitCode: result.code, stderr: result.stderr || '' };
  return { ok: false, status: 'ERROR', targetPercent: percent, exitCode: result.code, error: (result.stderr || result.stdout || 'Windows display scaling controller returned no structured result.').trim() };
}

async function probeScale(targetPercent, options = {}) {
  return invokeScaleUi('Probe', targetPercent, options);
}

async function setScale(targetPercent, options = {}) {
  return invokeScaleUi('Set', targetPercent, options);
}

function currentScaleSnapshot(screenApi) {
  if (!screenApi?.getPrimaryDisplay) return null;
  const display = screenApi.getPrimaryDisplay();
  const percent = percentFromScaleFactor(display.scaleFactor);
  return {
    displayId: String(display.id),
    percent,
    scaleFactor: Number(display.scaleFactor),
    bounds: display.bounds,
    workArea: display.workArea,
    size: display.size,
    workAreaSize: display.workAreaSize
  };
}

function scaleMatches(screenApi, targetPercent, tolerancePercent = 2) {
  const target = normalizePercent(targetPercent);
  const snapshot = currentScaleSnapshot(screenApi);
  return {
    ok: Boolean(target && snapshot && Math.abs(snapshot.percent - target) <= tolerancePercent),
    targetPercent: target,
    snapshot
  };
}

async function restoreScale(screenApi, targetPercent, options = {}) {
  const target = normalizePercent(targetPercent);
  if (!target) return { ok: false, status: 'RESTORE_INVALID_TARGET', error: 'Invalid restore scale percentage.' };
  const tolerancePercent = options.tolerancePercent || 2;
  const before = scaleMatches(screenApi, target, tolerancePercent);
  if (before.ok) {
    return {
      ok: true,
      status: 'ALREADY_AT_TARGET',
      requested: {
        ok: true,
        action: 'Set',
        targetPercent: target,
        status: 'NOT_NEEDED',
        detail: `Windows already reports ${target}% scaling; no restore change was required.`,
        selectedName: '',
        exitCode: 0,
        stderr: ''
      },
      verified: { ok: true, snapshot: before.snapshot, alreadyAtTarget: true },
      targetPercent: target
    };
  }

  const requested = await setScale(target, options);
  if (!requested.ok) {
    return {
      ok: false,
      status: 'RESTORE_REQUEST_FAILED',
      requested,
      verified: { ok: false, snapshot: currentScaleSnapshot(screenApi), error: 'Restore request failed.' },
      targetPercent: target
    };
  }
  const verified = screenApi
    ? await waitForScale(screenApi, target, options)
    : { ok: true, snapshot: null };
  return {
    ok: Boolean(verified.ok),
    status: verified.ok ? 'RESTORED' : 'RESTORE_VERIFY_FAILED',
    requested,
    verified,
    targetPercent: target
  };
}

async function waitForScale(screenApi, targetPercent, options = {}) {
  const target = normalizePercent(targetPercent);
  const timeoutMs = options.timeoutMs || 15000;
  const pollMs = options.pollMs || 250;
  const tolerance = options.tolerancePercent || 2;
  const started = Date.now();
  let last = currentScaleSnapshot(screenApi);
  while (Date.now() - started < timeoutMs) {
    last = currentScaleSnapshot(screenApi);
    if (last && Math.abs(last.percent - target) <= tolerance) return { ok: true, snapshot: last };
    await new Promise(resolve => setTimeout(resolve, pollMs));
  }
  return { ok: false, snapshot: last, error: `Windows did not report ${target}% scaling before the verification timeout.` };
}

function readRecoveryState() {
  try { return JSON.parse(fs.readFileSync(RECOVERY_FILE, 'utf8')); } catch { return null; }
}

function writeRecoveryState(state) {
  fs.mkdirSync(RECOVERY_DIR, { recursive: true });
  writeJsonAtomic(RECOVERY_FILE, state);
  return state;
}

function clearRecoveryState(extra = {}) {
  const current = readRecoveryState() || {};
  return writeRecoveryState({ ...current, ...extra, active: false, finishedAt: new Date().toISOString() });
}

function beginRecoveryState(originalSnapshot, metadata = {}) {
  const originalPercent = normalizePercent(originalSnapshot?.percent);
  if (!originalPercent) throw new Error('Cannot start display-scaling recovery without a valid original scale.');
  return writeRecoveryState({
    schemaVersion: 1,
    active: true,
    project: 'Rush ID Maker',
    release: metadata.release || null,
    sessionId: metadata.sessionId || null,
    parentPid: process.pid,
    originalPercent,
    originalSnapshot,
    currentRequestedPercent: originalPercent,
    startedAt: new Date().toISOString(),
    lastUpdatedAt: new Date().toISOString()
  });
}

function updateRecoveryState(patch = {}) {
  const current = readRecoveryState();
  if (!current) return null;
  return writeRecoveryState({ ...current, ...patch, lastUpdatedAt: new Date().toISOString() });
}

function startGuardian(options = {}) {
  if (process.platform !== 'win32') return { ok: false, reason: 'windows-only' };
  const node = options.nodeExecutable || resolveNodeExecutable();
  try {
    const child = spawn(node, [GUARDIAN, '--state', RECOVERY_FILE, '--parent-pid', String(process.pid)], {
      cwd: ROOT,
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
      env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }
    });
    child.unref();
    return { ok: true, pid: child.pid };
  } catch (error) {
    return { ok: false, reason: error.message || String(error) };
  }
}

async function restoreFromRecovery(screenApi, options = {}) {
  const state = readRecoveryState();
  if (!state?.active || !normalizePercent(state.originalPercent)) return { ok: true, status: 'NO_RECOVERY_REQUIRED' };
  const result = await restoreScale(screenApi, state.originalPercent, options);
  if (!result.ok) return { ...result, state };
  clearRecoveryState({
    recoveryResult: result.status === 'ALREADY_AT_TARGET' ? 'ALREADY_RESTORED' : 'RESTORED',
    restoredPercent: state.originalPercent
  });
  return { ...result, state };
}

function capability(screenApi) {
  const snapshot = currentScaleSnapshot(screenApi);
  return {
    supportedPlatform: process.platform === 'win32',
    controllerScriptPresent: fs.existsSync(SCRIPT),
    guardianPresent: fs.existsSync(GUARDIAN),
    ready: Boolean(process.platform === 'win32' && fs.existsSync(SCRIPT) && fs.existsSync(GUARDIAN) && snapshot?.percent),
    current: snapshot,
    targets: [...TARGETS],
    restorePolicy: 'original-setting'
  };
}

module.exports = {
  TARGETS,
  SCRIPT,
  RECOVERY_FILE,
  normalizePercent,
  percentFromScaleFactor,
  isTargetPercent,
  parseControllerResult,
  probeScale,
  setScale,
  currentScaleSnapshot,
  scaleMatches,
  restoreScale,
  waitForScale,
  readRecoveryState,
  beginRecoveryState,
  updateRecoveryState,
  clearRecoveryState,
  startGuardian,
  restoreFromRecovery,
  capability,
  runProcess
};

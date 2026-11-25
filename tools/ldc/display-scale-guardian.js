#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

function arg(name, fallback = null) {
  const index = process.argv.indexOf(name);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}
function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
function readJson(file) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } }
function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(temp, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  fs.renameSync(temp, file);
}
function parentAlive(pid) {
  try { process.kill(pid, 0); return true; } catch { return false; }
}
function restore(stateFile, state) {
  const root = path.resolve(__dirname, '..', '..');
  const script = path.join(root, 'tools', 'ldc', 'display-scale-uia.ps1');
  const result = spawnSync('powershell.exe', ['-NoLogo','-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',script,'-Action','Set','-TargetPercent',String(state.originalPercent)], {
    cwd: root,
    encoding: 'utf8',
    windowsHide: true,
    timeout: 25000
  });
  const updated = {
    ...state,
    active: false,
    guardianRecoveryAttemptedAt: new Date().toISOString(),
    guardianRecoveryExitCode: Number.isInteger(result.status) ? result.status : -1,
    guardianRecoveryResult: result.status === 0 ? 'RESTORE_REQUESTED' : 'RESTORE_FAILED'
  };
  writeJson(stateFile, updated);
}

(async () => {
  if (process.platform !== 'win32') return;
  const stateFile = path.resolve(arg('--state') || '');
  const parentPid = Number(arg('--parent-pid') || 0);
  if (!stateFile || !parentPid) return;
  for (;;) {
    const state = readJson(stateFile);
    if (!state?.active) return;
    if (!parentAlive(parentPid)) {
      restore(stateFile, state);
      return;
    }
    await sleep(1000);
  }
})().catch(() => process.exitCode = 1);

const fs = require('fs');
const path = require('path');

function isUsableExecutable(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function looksLikeNodeExecutable(value) {
  if (!isUsableExecutable(value)) return false;
  return /^node(?:\.exe)?$/i.test(path.basename(value.trim()));
}

function resolveNodeExecutable(context = {}) {
  const env = context.env || process.env;
  const execPath = context.execPath || process.execPath;
  const electronVersion = Object.prototype.hasOwnProperty.call(context, 'electronVersion')
    ? context.electronVersion
    : process.versions.electron;
  const platform = context.platform || process.platform;

  const explicitCandidates = [env.RUSH_ID_NODE_EXE, env.npm_node_execpath, env.NODE];
  for (const candidate of explicitCandidates) {
    if (!isUsableExecutable(candidate)) continue;
    const trimmed = candidate.trim();
    if (!path.isAbsolute(trimmed) || fs.existsSync(trimmed)) return trimmed;
  }

  // Outside Electron, process.execPath is the correct Node executable.
  if (!electronVersion && looksLikeNodeExecutable(execPath)) return execPath;

  // Inside Electron, process.execPath is electron.exe/Electron and MUST NOT be
  // used to run Node regression scripts. Use the Node executable available on PATH.
  return platform === 'win32' ? 'node.exe' : 'node';
}

function resolveNpmExecutable(context = {}) {
  const platform = context.platform || process.platform;
  return platform === 'win32' ? 'npm.cmd' : 'npm';
}

function shouldUseShell(command, context = {}) {
  const platform = context.platform || process.platform;
  if (platform !== 'win32') return false;
  return /\.(?:cmd|bat)$/i.test(String(command || ''));
}

module.exports = {
  looksLikeNodeExecutable,
  resolveNodeExecutable,
  resolveNpmExecutable,
  shouldUseShell
};

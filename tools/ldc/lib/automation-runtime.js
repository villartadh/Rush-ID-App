const fs = require('fs');
const path = require('path');
const { ROOT } = require('./protected-contracts');

const REQUIRED_PLAYWRIGHT_VERSION = '1.63.0';

function resolvePackageJson(name) {
  try { return require.resolve(`${name}/package.json`, { paths: [ROOT] }); }
  catch { return null; }
}

function getAutomationCapability() {
  const playwrightPackage = resolvePackageJson('playwright-core');
  const electronPackage = resolvePackageJson('electron');
  let playwrightVersion = null;
  let electronVersion = null;
  if (playwrightPackage) {
    try { playwrightVersion = JSON.parse(fs.readFileSync(playwrightPackage, 'utf8')).version; } catch {}
  }
  if (electronPackage) {
    try { electronVersion = JSON.parse(fs.readFileSync(electronPackage, 'utf8')).version; } catch {}
  }
  const playwrightReady = playwrightVersion === REQUIRED_PLAYWRIGHT_VERSION;
  return {
    platform: process.platform,
    supportedPlatform: process.platform === 'win32',
    playwrightPackage,
    playwrightVersion,
    requiredPlaywrightVersion: REQUIRED_PLAYWRIGHT_VERSION,
    electronPackage,
    electronVersion,
    playwrightReady,
    ready: Boolean(process.platform === 'win32' && playwrightReady && electronPackage),
    reason: process.platform !== 'win32'
      ? 'Native Electron UI automation is accepted on the Windows reference machine; non-Windows engineering runs validate the automation contract only.'
      : (!playwrightReady ? `playwright-core ${REQUIRED_PLAYWRIGHT_VERSION} is required.` : (!electronPackage ? 'Electron runtime is missing.' : 'ready'))
  };
}

module.exports = { REQUIRED_PLAYWRIGHT_VERSION, getAutomationCapability };

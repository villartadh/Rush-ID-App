const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const lock = require(path.join(root, 'package-lock.json'));
const main = fs.readFileSync(path.join(root, 'src', 'main.js'), 'utf8');
const preload = fs.readFileSync(path.join(root, 'src', 'preload.js'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const launcherBootstrap = fs.readFileSync(path.join(root, 'tools', 'bootstrap-launch.ps1'), 'utf8');

assert(/^0\.12\.(5[8-9]|[6-9]\d|\d{3,})$/.test(pkg.version), 'v0.12.58+ compatibility release expected');
assert.strictEqual(pkg.devDependencies.electron, '44.2.0', 'Electron must be pinned exactly to the validated 44.2.0 candidate');
assert.strictEqual(pkg.engines.node, '>=22.12.0', 'Electron 44 npm tooling requires Node >=22.12.0');
assert.strictEqual(pkg.scripts['electron:install'], 'install-electron', 'explicit Electron 42+ binary install command must be available');
assert.strictEqual(pkg.scripts['check:runtime'], 'node tools/check-runtime-compatibility-v0.12.58.js', 'runtime preflight command must be available');

assert.strictEqual(lock.version, pkg.version, 'package-lock project version must match package.json');
assert.strictEqual(lock.packages[''].version, pkg.version, 'package-lock root version must match package.json');
assert.strictEqual(lock.packages[''].devDependencies.electron, '44.2.0', 'package-lock root must pin Electron 44.2.0');
assert.strictEqual(lock.packages['node_modules/electron'].version, '44.2.0', 'package-lock Electron artifact must be 44.2.0');
assert.deepStrictEqual(lock.packages['node_modules/electron'].dependencies, {
  '@electron-internal/extract-zip': '^1.0.1',
  '@electron/get': '^5.0.0',
  '@types/node': '^24.9.0'
}, 'Electron 44 npm dependency contract must match the validated release metadata');
assert.strictEqual(lock.packages['node_modules/@electron/get'].version, '5.0.0', '@electron/get v5 lock expected');
assert.strictEqual(lock.packages['node_modules/@electron-internal/extract-zip'].version, '1.0.3', 'Electron internal extractor lock expected');

assert.match(main, /contextIsolation:\s*true/, 'contextIsolation must remain enabled');
assert.match(main, /nodeIntegration:\s*false/, 'renderer Node integration must remain disabled');
assert.match(main, /sandbox:\s*true/, 'renderer sandbox must remain enabled');
assert.match(main, /setWindowOpenHandler/, 'popup blocking must remain configured');
assert.match(main, /setPermissionRequestHandler/, 'default-deny permission boundary must remain configured');
assert.doesNotMatch(renderer, /require\(["']electron["']\)/, 'production renderer must not import Electron directly');
assert.doesNotMatch(renderer, /\bclipboard\./, 'production renderer must not directly use Electron clipboard APIs');
assert.doesNotMatch(preload, /require\(["']\.\//, 'sandboxed preload must not regain direct local application-module imports');

assert.match(launcherBootstrap, /run check:runtime/, 'one-click bootstrap must run the runtime compatibility preflight');
assert.match(launcherBootstrap, /run electron:install/, 'one-click bootstrap must explicitly install the Electron binary when missing');

const preflight = spawnSync(process.execPath, [path.join(root, 'tools', 'check-runtime-compatibility-v0.12.58.js'), '--json'], {
  cwd: root,
  encoding: 'utf8'
});
assert.strictEqual(preflight.status, 0, `runtime preflight failed: ${preflight.stderr || preflight.stdout}`);
const result = JSON.parse(preflight.stdout);
assert.strictEqual(result.ok, true, 'runtime preflight must pass on the development toolchain');
assert.strictEqual(result.electronTarget, '44.2.0', 'runtime preflight must report Electron 44.2.0');

console.log('PASS: v0.12.58 Electron 44 compatibility and dependency-maintenance contract');
console.log(`  Node ${result.node} satisfies >=${result.minNode}`);
console.log(`  Electron ${result.electronTarget} is pinned in package.json + package-lock`);
console.log('  sandbox/contextIsolation/IPC boundaries remain enforced');
console.log('  Electron 42+ on-demand binary installation is documented and scripted');

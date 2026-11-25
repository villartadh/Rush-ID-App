const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const EXPECTED = {
  appVersion: '0.13.5',
  playwright: '1.63.0',
  electron: '44.2.0',
  nodeMin: [22, 12, 0],
  yunetSha256: '8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4',
  modnetSha256: 'd381d71c0e85f0edc28df99a6dd59544b0c33cc2bf234b1fc22aa417fec127be'
};

function versionTuple(value) {
  const match = String(value || '').replace(/^v/, '').match(/^(\d+)\.(\d+)\.(\d+)/);
  return match ? match.slice(1, 4).map(Number) : [0, 0, 0];
}

function gte(a, b) {
  for (let i = 0; i < 3; i += 1) {
    if (a[i] > b[i]) return true;
    if (a[i] < b[i]) return false;
  }
  return true;
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

function checkFile(label, relativePath) {
  const filePath = path.join(ROOT, relativePath);
  return {
    id: `file:${relativePath}`,
    label,
    status: fs.existsSync(filePath) ? 'PASS' : 'FAIL',
    detail: relativePath
  };
}

function add(results, id, label, ok, detail, severity = 'required') {
  results.push({ id, label, status: ok ? 'PASS' : (severity === 'advisory' ? 'ADVISORY' : 'FAIL'), detail, severity });
}

function runPreflight(options = {}) {
  const requireFaceEngine = options.requireFaceEngine === true;
  const requireElectronBinary = options.requireElectronBinary === true;
  const results = [];
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const mainSource = fs.readFileSync(path.join(ROOT, 'src', 'main.js'), 'utf8');
  const preloadSource = fs.readFileSync(path.join(ROOT, 'src', 'preload.js'), 'utf8');
  const rendererSource = fs.readFileSync(path.join(ROOT, 'src', 'renderer.js'), 'utf8');

  add(results, 'app-version', 'Application version', pkg.version === EXPECTED.appVersion, `${pkg.version} (expected ${EXPECTED.appVersion})`);
  add(results, 'node-runtime', 'Node runtime', gte(versionTuple(process.version), EXPECTED.nodeMin), `${process.version} (required >=22.12.0)`);
  add(results, 'electron-pin', 'Electron dependency pin', pkg.devDependencies?.electron === EXPECTED.electron, `${pkg.devDependencies?.electron || 'missing'} (expected ${EXPECTED.electron})`);
  add(results, 'playwright-pin', 'Playwright-core dependency pin', pkg.devDependencies?.['playwright-core'] === EXPECTED.playwright, `${pkg.devDependencies?.['playwright-core'] || 'missing'} (expected ${EXPECTED.playwright})`);

  [
    ['Main process', 'src/main.js'],
    ['Preload bridge', 'src/preload.js'],
    ['Renderer', 'src/renderer.js'],
    ['Backup service', 'src/services/BackupService.js'],
    ['Auto Frame optimizer', 'src/photo/auto-frame.js'],
    ['Runtime workflow harness', 'tests/support/runtime-workflow-harness-v0.12.57.js'],
    ['Pilot acceptance checklist', 'PILOT-ACCEPTANCE-CHECKLIST.md'],
    ['Pilot recovery runbook', 'PILOT-RECOVERY-RUNBOOK.md'],
    ['Release documentation index', 'docs/releases/README.md'],
    ['Current Release Dossier', 'docs/releases/v0.13.5/RELEASE-DOSSIER-v0.13.5.md'],
    ['Automatic Test Gate plan', 'tools/ldc/automation/plan-v0.13.5.json'],
    ['Focused seven-photo AI UAT plan', 'tools/ldc/automation/plan-ai-uat-v0.13.5.json'],
    ['Seven-photo AI UAT gate', 'tools/ldc/lib/ai-photo-uat-gate.js'],
    ['Seven-photo AI UAT fixture manifest', 'tools/ldc/fixtures/ai-photo-uat/manifest.json'],
    ['Seven-photo AI UAT automation contract', 'tests/ai-photo-uat-automation-v0.13.5.test.js'],
    ['Playwright Electron runner', 'tools/ldc/automation/playwright-electron-runner.js','tools/ldc/automation/stale-release-guard.js'],
    ['Print-to-PDF proof validator', 'tools/ldc/automation/print-pdf-proof.js'],
    ['Visual evidence review', 'tools/ldc/lib/visual-review.js'],
    ['Windows PowerShell native stderr bootstrap regression', 'tests/bootstrap-native-stderr-v0.12.112.test.js'],
    ['Accepted v0.12.121 baseline promotion regression', 'tests/baseline-promotion-sync-v0.13.5.test.js'],
    ['History/Reprint operator separation regression', 'tests/live-history-reprint-behavior.test.js'],
    ['History/Reprint scaling fixture regression', 'tests/display-scaling-history-reprint-fixture-v0.12.117.test.js'],
    ['Settings/Admin accepted hierarchy regression', 'tests/live-settings-admin-behavior.test.js'],
    ['Settings/Admin scaling fixture regression', 'tests/display-scaling-settings-fixture-v0.12.116.test.js'],
    ['One-Click historical baseline registry rollover regression', 'tests/one-click-historical-baseline-rollover-v0.12.115.test.js'],
    ['Live behavior version-independence regression', 'tests/one-click-live-behavior-version-independence-v0.12.119.test.js'],
    ['One-Click assertHidden action support regression', 'tests/playwright-assert-hidden-action-v0.12.121.test.js'],
    ['Operator status consolidation regression', 'tests/operator-status-consolidation-v0.12.120.test.js'],
    ['Operator status scaling fixture regression', 'tests/display-scaling-operator-status-fixture-v0.12.120.test.js'],
    ['AI Photo Quality Inspector engine regression', 'tests/photo-quality-inspector-v0.13.0.test.js'],
    ['Real-photo quality hardening regression', 'tests/photo-quality-real-photo-hardening-v0.13.4.test.js'],
    ['AI Photo Quality Inspector UI regression', 'tests/photo-quality-inspector-ui-v0.13.0.test.js'],
    ['AI Photo Quality Inspector scaling fixture regression', 'tests/display-scaling-ai-quality-fixture-v0.13.0.test.js'],
    ['One-Click 0.13-line registry rollover regression', 'tests/one-click-013-line-registry-rollover-v0.13.1.test.js'],
    ['Print operator-status state-coherence regression', 'tests/print-operator-status-coherence-v0.13.3.test.js'],
    ['Automatic Gate registry file-existence regression', 'tests/acceptance-registry-file-existence-v0.13.5.test.js'],
    ['Accepted-baseline display-scaling loader regression', 'tests/display-scaling-baseline-loader-v0.12.114.test.js'],
    ['Step 4 fixture navigation regression', 'tests/display-scaling-step4-fixture-navigation-v0.12.113.test.js'],
    ['Step 4 diagnostic-coherence scaling regression', 'tests/display-scaling-step4-diagnostic-coherence-v0.12.111.test.js']
  ].forEach(([label, rel]) => results.push(checkFile(label, rel)));

  add(results, 'security-context-isolation', 'Electron context isolation', /contextIsolation\s*:\s*true/.test(mainSource), 'contextIsolation: true');
  add(results, 'security-node-integration', 'Renderer Node integration disabled', /nodeIntegration\s*:\s*false/.test(mainSource), 'nodeIntegration: false');
  add(results, 'security-sandbox', 'Electron renderer sandbox', /sandbox\s*:\s*true/.test(mainSource), 'sandbox: true');
  add(results, 'automation-isolated-userdata', 'Automatic Test Gate isolated userData', /RUSH_ID_AUTOMATION_USER_DATA/.test(mainSource) && /app\.setPath\("userData"/.test(mainSource) && mainSource.indexOf('app.setPath("userData"') < mainSource.indexOf('app.requestSingleInstanceLock()'), 'test-only userData is validated and assigned before the single-instance lock');
  add(results, 'preload-isolation', 'Preload compute isolation', !/require\(['"]\.\/(?:photo|layout|domain|engines|services)\//.test(preloadSource), 'no direct preload imports of application compute modules');

  const { packPackage } = require(path.join(ROOT, 'src', 'layout', 'layout-engine.js'));
  const six = packPackage([{ width: 2, height: 2, quantity: 6, orientationMode: 'auto', templateId: '2x2', templateName: '2x2' }], { margin: 0, gap: 0, autoRotate: true });
  const nine = packPackage([{ width: 2, height: 2, quantity: 9, orientationMode: 'auto', templateId: '2x2', templateName: '2x2' }], { margin: 0, gap: 0, autoRotate: true });
  add(results, 'layout-six-up', 'Six 2×2 photos fit one 4×6 sheet', six.totalPhotos === 6 && six.sheets.length === 1 && six.impossible.length === 0, `${six.totalPhotos} photos / ${six.sheets.length} sheet(s)`);
  add(results, 'layout-nine-up', 'Nine 2×2 photos require two 4×6 sheets', nine.totalPhotos === 9 && nine.sheets.length === 2 && nine.impossible.length === 0, `${nine.totalPhotos} photos / ${nine.sheets.length} sheet(s)`);

  const { PrintEngine } = require(path.join(ROOT, 'src', 'engines', 'PrintEngine.js'));
  const printEngine = new PrintEngine();
  const printValidation = printEngine.validate({
    jobId: 'PILOT-PREFLIGHT',
    pages: ['data:image/png;base64,cGlsb3Q='],
    copies: 1,
    usePrintDialog: true,
    profile: {
      printerName: '',
      paper: { id: '4x6', name: '4 × 6 in', widthIn: 6, heightIn: 4 },
      dpi: 300,
      borderless: false,
      calibration: { scaleX: 1, scaleY: 1, offsetXIn: 0, offsetYIn: 0 }
    }
  });
  add(results, 'print-profile', 'Production print profile validates', printValidation.ok === true && printValidation.profile?.dpi === 300 && printValidation.profile?.paper?.widthIn === 6 && printValidation.profile?.paper?.heightIn === 4, printValidation.ok ? '4×6 / 300 DPI / Windows dialog contract' : (printValidation.error || 'validation failed'));
  add(results, 'print-raster-contract', 'Renderer 4×6 raster contract', /const dpi = 300;[\s\S]{0,160}width: 6 \* dpi, height: 4 \* dpi/.test(rendererSource), '1800×1200 pixels at 300 DPI');
  const pdfProofSource = fs.readFileSync(path.join(ROOT, 'tools', 'ldc', 'automation', 'print-pdf-proof.js'), 'utf8');
  const autoRunnerSource = fs.readFileSync(path.join(ROOT, 'tools', 'ldc', 'automation', 'playwright-electron-runner.js'), 'utf8');
  add(results, 'print-pdf-proof-contract', 'Automated Print-to-PDF proof contract', /widthPt:\s*432/.test(pdfProofSource) && /heightPt:\s*288/.test(pdfProofSource) && /webContents\.printToPDF/.test(autoRunnerSource) && /preferCSSPageSize:\s*true/.test(autoRunnerSource), 'production calibration raster -> PrintEngine HTML -> Electron printToPDF -> 6x4 MediaBox inspection');
  add(results, 'reprint-gate', 'Reprint Step 3 review gate', /if \(n === 4 && state\.reprintReviewPending\)/.test(rendererSource) && /Reprint routed to Step 3 for framing review/.test(rendererSource), 'History → Reprint requires Step 3 review before Step 4');
  const monitorDoc = fs.readFileSync(path.join(ROOT, 'docs', 'DIAGNOSTIC-MONITOR.md'), 'utf8');
  const monitorHtml = fs.readFileSync(path.join(ROOT, 'src', 'index.html'), 'utf8');
  add(results, 'diagnostic-monitor', 'Operator-friendly Diagnostic Monitor contract', /operator-friendly|plain-language|App Status/i.test(monitorDoc) && /Copy summary/.test(monitorHtml) && /Technical details are captured automatically for archived support reports/.test(monitorHtml) && !/Open log folder/.test(monitorHtml), 'plain-language status in normal UI; raw technical evidence reserved for archived support reports');
  const ldcHtml = fs.readFileSync(path.join(ROOT, 'tools', 'ldc', 'index.html'), 'utf8');
  const ldcRenderer = fs.readFileSync(path.join(ROOT, 'tools', 'ldc', 'renderer.js'), 'utf8');
  add(results, 'ldc-operator-status', 'Operator-friendly LDC status contract', /Current status/.test(ldcHtml) && /What is running/.test(ldcHtml) && /What you should do/.test(ldcHtml) && /Technical logs, commands, paths, process details, hashes, and test internals are captured automatically in the background/.test(ldcHtml) && !/<pre id=\"monitor\"/.test(ldcHtml) && !/line\(`\$\{event\.stream/.test(ldcRenderer), 'plain-language progress only; raw command output remains in background evidence files');
  const scaleController = fs.readFileSync(path.join(ROOT, 'tools', 'ldc', 'lib', 'display-scale-controller.js'), 'utf8');
  const scalePs = fs.readFileSync(path.join(ROOT, 'tools', 'ldc', 'display-scale-uia.ps1'), 'utf8');
  add(results, 'display-scale-gate', 'Guarded Windows display scaling gate contract', /Test All &amp; Restore/.test(ldcHtml) && /runDisplayScaling/.test(ldcRenderer) && /ms-settings:display/.test(scalePs) && !/Set-ItemProperty|HKEY_|HKCU:/i.test(scalePs) && /beginRecoveryState/.test(scaleController) && /startGuardian/.test(scaleController), '100/125/150% native scaling via Windows Settings UI Automation with original-setting recovery and no DPI registry writes');
  const scaleRunner = fs.readFileSync(path.join(ROOT, 'tools', 'ldc', 'lib', 'display-scaling-runner.js'), 'utf8');
  const scaleSmoke = fs.readFileSync(path.join(ROOT, 'tools', 'ldc', 'automation', 'display-scale-smoke-runner.js'), 'utf8');
  add(results, 'display-scale-baseline-sync', 'Display scaling uses live protected baseline', /loadProtectedManifest\(\)\.acceptedBaseline/.test(scaleRunner) && !/const baseline = ['\"]0\.12\.90['\"]/.test(scaleRunner), 'scaling session baseline derives from tools/ldc protected-baseline pointer');
  const winappAdapter = fs.readFileSync(path.join(ROOT, 'tools', 'ldc', 'lib', 'winapp-ui-automation.js'), 'utf8');
  add(results, 'display-scale-winapp-adapter', 'Microsoft WinApp exact-HWND UI Automation/WGC adapter', /'ui', 'inspect', '-w'/.test(winappAdapter) && /'ui', 'record', '-w'/.test(winappAdapter) && /mode === 'wgc'/.test(winappAdapter) && /winapp-ui-automation/.test(scaleRunner) && /winapp-ui-automation/.test(scaleSmoke) && !/foreground-verifier/.test(scaleRunner) && !/foreground-verifier/.test(scaleSmoke), 'exact HWND is verified with Microsoft UI Automation and captured through WGC; foreground state is not acceptance-critical');
  add(results, 'display-scale-wgc-frame-path', 'WinApp WGC frame-artifact path contract', /frameArtifacts\?\.directory/.test(winappAdapter) && /videoParsed\.name/.test(winappAdapter) && !/\$\{videoPath\}\.frames/.test(winappAdapter), 'reported frameArtifacts.directory is authoritative; fallback strips the video extension');
  add(results, 'display-scale-step3-evidence', 'Display scaling captures changed Step 3 hierarchy', /frame-package-preset-management/.test(scaleSmoke) && /packagePresetManage/.test(scaleSmoke) && /loadPackagePreset/.test(scaleSmoke) && /packageOptions/.test(scaleSmoke) && /print-readiness-ready-state/.test(scaleSmoke), '100/125/150% smoke evidence targets Package presets, Manage presets, and Sheet layout');
  const bootstrapSource = fs.readFileSync(path.join(ROOT, 'tools', 'bootstrap-launch.ps1'), 'utf8');
  add(results, 'winapp-bootstrap-contract', 'One-click bootstrap provisions pinned Microsoft WinApp CLI', /Microsoft\.winappcli/.test(bootstrapSource) && /--version 0\.7\.0/.test(bootstrapSource) && /winapp\.exe/.test(bootstrapSource), 'Microsoft WinApp CLI 0.7.0 is installed only when missing');

  const { verifyProtectedSource } = require(path.join(ROOT, 'tools', 'ldc', 'lib', 'protected-contracts.js'));
  const protectedSource = verifyProtectedSource();
  add(results, 'protected-v0.12.121-src-scope', 'v0.13.5 production source protection', protectedSource.status === 'PASS' && protectedSource.baseline === '0.12.121' && protectedSource.authorizedChangeCount === 7 && protectedSource.unchangedFileCount === 57, `${protectedSource.unchangedFileCount} unchanged v0.12.121 files; ${protectedSource.authorizedChangeCount} authorized Advanced AI/diagnostic change(s); ${protectedSource.failureCount} failure(s)`);
  add(results, 'history-reprint-isolation', 'History/Reprint working identity separation', /REPRINT_SOURCE_MUTATION_BLOCKED/.test(rendererSource) && /beginReprintContext\(sourceRecord\)/.test(rendererSource) && /createWorkingJobId\("RP"\)/.test(rendererSource) && /reprint:\s*reprintAuditSnapshot\(\)/.test(rendererSource), 'reprint activeJobId is isolated from immutable sourceJobId and persisted as audit linkage');
  ['tools/ldc/main.cjs','tools/ldc/preload.cjs','tools/ldc/index.html','tools/ldc/renderer.js','tools/ldc/styles.css','tools/ldc/gate-cli.js','tools/ldc/lib/gate-runner.js','tools/ldc/lib/session-store.js','tools/ldc/lib/automation-runtime.js','tools/ldc/lib/visual-review.js','tools/ldc/lib/gate-report.js','tools/ldc/lib/display-scale-controller.js','tools/ldc/lib/display-scaling-runner.js','tools/ldc/lib/winapp-ui-automation.js','tools/ldc/display-scale-uia.ps1','tools/ldc/display-scale-guardian.js','tools/ldc/automation/display-scale-smoke-runner.js','tools/ldc/automation/playwright-electron-runner.js','tools/ldc/automation/stale-release-guard.js','tools/ldc/automation/plan-v0.13.5.json','tools/ldc/automation/plan-ai-uat-v0.13.5.json','tools/ldc/lib/ai-photo-uat-gate.js','tools/ldc/fixtures/ai-photo-uat/manifest.json'].forEach((rel) => results.push(checkFile(`LDC ${rel}`, rel)));

  const tempProbe = path.join(os.tmpdir(), `rush-id-pilot-preflight-${process.pid}-${Date.now()}.tmp`);
  try {
    fs.writeFileSync(tempProbe, 'rush-id-maker-pilot-preflight');
    const ok = fs.readFileSync(tempProbe, 'utf8') === 'rush-id-maker-pilot-preflight';
    add(results, 'temp-write', 'Local temporary storage write/read', ok, os.tmpdir());
  } catch (error) {
    add(results, 'temp-write', 'Local temporary storage write/read', false, error.message || String(error));
  } finally {
    try { fs.unlinkSync(tempProbe); } catch {}
  }

  const yunetPath = path.join(ROOT, '.face-engine', 'models', 'face_detection_yunet_2023mar.onnx');
  const modnetPath = path.join(ROOT, '.face-engine', 'models', 'modnet-photographic.onnx');
  const faceSeverity = requireFaceEngine ? 'required' : 'advisory';
  if (fs.existsSync(yunetPath)) {
    const actual = sha256File(yunetPath);
    add(results, 'yunet-model', 'YuNet model checksum', actual === EXPECTED.yunetSha256, `${actual.slice(0, 12)}…`, faceSeverity);
  } else {
    add(results, 'yunet-model', 'YuNet model installed', false, 'run tools/install-face-engine.ps1', faceSeverity);
  }
  if (fs.existsSync(modnetPath)) {
    const actual = sha256File(modnetPath);
    add(results, 'modnet-model', 'MODNet model checksum', actual === EXPECTED.modnetSha256, `${actual.slice(0, 12)}…`, faceSeverity);
  } else {
    add(results, 'modnet-model', 'MODNet model installed', false, 'run tools/install-face-engine.ps1', faceSeverity);
  }

  const winappSeverity = process.platform === 'win32' ? 'required' : 'advisory';
  if (process.platform === 'win32') {
    const { spawnSync } = require('child_process');
    const probe = spawnSync('winapp.exe', ['--help'], { windowsHide: true, encoding: 'utf8', timeout: 15000 });
    add(results, 'winapp-cli-installed', 'Microsoft WinApp CLI available', !probe.error && probe.status === 0, !probe.error && probe.status === 0 ? 'winapp --help succeeded' : 'run the one-click launcher; it installs Microsoft.winappcli 0.7.0 when missing', winappSeverity);
  } else {
    add(results, 'winapp-cli-installed', 'Microsoft WinApp CLI available', false, 'Windows-only dependency; one-click Windows bootstrap provisions Microsoft.winappcli 0.7.0', winappSeverity);
  }

  const playwrightPackage = path.join(ROOT, 'node_modules', 'playwright-core', 'package.json');
  const playwrightSeverity = process.platform === 'win32' || requireElectronBinary ? 'required' : 'advisory';
  if (fs.existsSync(playwrightPackage)) {
    const installedPlaywright = JSON.parse(fs.readFileSync(playwrightPackage, 'utf8')).version;
    add(results, 'playwright-installed', 'Installed Playwright-core version', installedPlaywright === EXPECTED.playwright, `${installedPlaywright} (expected ${EXPECTED.playwright})`, playwrightSeverity);
  } else {
    add(results, 'playwright-installed', 'Playwright-core automation runtime installed', false, 'run npm install; the one-click launcher installs the pinned automation dependency', playwrightSeverity);
  }

  const electronPackage = path.join(ROOT, 'node_modules', 'electron', 'package.json');
  const electronSeverity = requireElectronBinary ? 'required' : 'advisory';
  if (fs.existsSync(electronPackage)) {
    const installedElectron = JSON.parse(fs.readFileSync(electronPackage, 'utf8')).version;
    add(results, 'electron-installed', 'Installed Electron version', installedElectron === EXPECTED.electron, `${installedElectron} (expected ${EXPECTED.electron})`, electronSeverity);
  } else {
    add(results, 'electron-installed', 'Electron binary installed', false, 'run npm install and npm run electron:install', electronSeverity);
  }

  const failCount = results.filter(item => item.status === 'FAIL').length;
  const advisoryCount = results.filter(item => item.status === 'ADVISORY').length;
  return {
    schemaVersion: 1,
    release: EXPECTED.appVersion,
    generatedAt: new Date().toISOString(),
    platform: process.platform,
    node: process.version,
    status: failCount === 0 ? 'PASS' : 'FAIL',
    failCount,
    advisoryCount,
    results
  };
}

function printReport(report, asJson = false) {
  if (asJson) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    return;
  }
  console.log(`Rush ID Maker v${report.release} — Pilot/LDC Preflight`);
  console.log(`Status: ${report.status} | Required failures: ${report.failCount} | Advisories: ${report.advisoryCount}`);
  for (const item of report.results) {
    console.log(`${item.status.padEnd(8)} ${item.label} — ${item.detail}`);
  }
}

if (require.main === module) {
  const args = new Set(process.argv.slice(2));
  const report = runPreflight({
    requireFaceEngine: args.has('--require-face-engine') || args.has('--full'),
    requireElectronBinary: args.has('--require-electron') || args.has('--full')
  });
  printReport(report, args.has('--json'));
  if (report.status !== 'PASS') process.exitCode = 1;
}

module.exports = { runPreflight, EXPECTED };

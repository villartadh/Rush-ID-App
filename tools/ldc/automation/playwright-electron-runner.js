#!/usr/bin/env node
'use strict';
const { findStaleReleaseText } = require('./stale-release-guard');

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const CURRENT_RELEASE = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
const { PrintEngine } = require(path.join(ROOT, 'src', 'engines', 'PrintEngine.js'));
const { EXPECTED: PRINT_PDF_EXPECTED, decodePngDataUrl, validatePrintPdfEvidence } = require('./print-pdf-proof.js');

function arg(name, fallback = null) {
  const index = process.argv.indexOf(name);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}
function now() { return new Date().toISOString(); }
function ensureDir(dir) { fs.mkdirSync(dir, { recursive: true }); return dir; }
function safeName(value) { return String(value || 'step').replace(/[^a-z0-9._-]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'step'; }
function sha256(file) { const h = crypto.createHash('sha256'); h.update(fs.readFileSync(file)); return h.digest('hex'); }
function appendNdjson(file, value) { fs.appendFileSync(file, `${JSON.stringify(value)}\n`, 'utf8'); }
function writeJson(file, value) { fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8'); }
function relative(file, root) { return path.relative(root, file).replace(/\\/g, '/'); }
function sanitizeText(text, root) { return String(text || '').replaceAll(root, '<PROJECT_ROOT>').replace(/[A-Za-z]:\\Users\\[^\\\r\n]+/gi, '<USER_PATH>'); }
function safeControl(target) {
  if (!target || typeof target !== 'object') return { control: 'unknown' };
  return {
    control: target.id || target.ariaLabel || target.role || target.tag || 'unknown',
    tag: target.tag || null,
    role: target.role || null,
    inputType: target.inputType || null,
    protected: Boolean(target.protected)
  };
}

const SAFE_KEYS = new Set(['Tab','Enter','Escape','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','PageUp','PageDown','Shift','Control','Alt','Meta']);

async function main() {
  const sessionDir = path.resolve(arg('--session-dir') || '');
  const planPath = path.resolve(arg('--plan') || path.join(__dirname, `plan-v${CURRENT_RELEASE}.json`));
  if (!sessionDir || !fs.existsSync(sessionDir)) throw new Error('A valid --session-dir is required.');
  if (!fs.existsSync(planPath)) throw new Error(`Automation plan is missing: ${planPath}`);

  const reportPath = path.join(sessionDir, 'automation-report.json');
  const automationDir = ensureDir(path.join(sessionDir, 'automation'));
  const screenshotDir = ensureDir(path.join(automationDir, 'screenshots'));
  const runtimeDir = ensureDir(path.join(automationDir, 'app-runtime'));
  const interactionPath = path.join(automationDir, 'interactions.ndjson');
  const tracePath = path.join(automationDir, 'playwright-trace.zip');
  const sandboxUserData = path.join(sessionDir, 'sandbox-user-data');
  const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
  const startedAt = now();
  const report = {
    schemaVersion: 1,
    project: 'Rush ID Maker',
    release: plan.release,
    planId: plan.planId,
    driver: plan.driver,
    sessionId: path.basename(sessionDir),
    startedAt,
    finishedAt: null,
    status: 'RUNNING',
    environment: { platform: process.platform, arch: process.arch, node: process.version },
    steps: [],
    artifacts: { screenshots: [], trace: null, appRuntimeLogs: [], interactions: relative(interactionPath, sessionDir), printPdf: null, aiPhotoUat: null, video: { status: 'NOT_APPLICABLE', reason: `v${CURRENT_RELEASE} uses Playwright trace screencast + per-step screenshots; standalone video capture is deferred.` } },
    pendingHuman: plan.pendingHuman || [],
    cleanup: { attempted: false, status: 'PENDING', sandboxUserDataRemoved: false }
  };

  let electronApp = null;
  let page = null;
  let context = null;
  let originalMode = null;
  let originalBounds = null;
  let tracingStarted = false;
  let failed = false;

  const record = (payload) => appendNdjson(interactionPath, { timestamp: now(), sessionId: report.sessionId, source: 'playwright-electron', ...payload });
  const emit = (payload) => process.stdout.write(`AUTOMATION_EVENT ${JSON.stringify({ timestamp: now(), sessionId: report.sessionId, ...payload })}\n`);

  try {
    if (process.platform !== 'win32') {
      report.status = 'NOT_APPLICABLE';
      report.reason = 'Native Electron Playwright automation is executed on the Windows reference machine.';
      writeJson(reportPath, { ...report, finishedAt: now() });
      process.stdout.write('AUTOMATION_NOT_APPLICABLE Windows reference machine required.\n');
      return;
    }

    const playwrightPackage = require.resolve('playwright-core/package.json', { paths: [ROOT] });
    const playwrightVersion = JSON.parse(fs.readFileSync(playwrightPackage, 'utf8')).version;
    const { _electron } = require(require.resolve('playwright-core', { paths: [ROOT] }));
    const electronExecutable = require(require.resolve('electron', { paths: [ROOT] }));
    report.environment.playwright = playwrightVersion;
    report.environment.electronExecutable = '<PROJECT_ELECTRON>';

    ensureDir(sandboxUserData);
    const env = { ...process.env,
      RUSH_ID_AUTOMATION_USER_DATA: sandboxUserData,
      RUSH_ID_AUTOMATION_EVIDENCE_ROOT: sessionDir,
      RUSH_ID_AUTOMATION_SESSION_ID: report.sessionId,
      RUSH_ID_AUTOMATION_ACTIVE: '1'
    };
    delete env.ELECTRON_RUN_AS_NODE;

    emit({ type: 'automation-start', planId: plan.planId, playwrightVersion });
    electronApp = await _electron.launch({
      executablePath: electronExecutable,
      args: [ROOT],
      cwd: ROOT,
      env,
      timeout: 30000,
      artifactsDir: automationDir
    });
    context = electronApp.context();
    await context.tracing.start({ screenshots: true, snapshots: { dom: true, aria: true, screen: true }, sources: false, title: `Rush ID Maker ${plan.release} ${report.sessionId}` });
    tracingStarted = true;
    page = await electronApp.firstWindow({ timeout: 20000 });

    const child = electronApp.process();
    const stdoutPath = path.join(runtimeDir, 'electron-stdout.log');
    const stderrPath = path.join(runtimeDir, 'electron-stderr.log');
    child.stdout?.on('data', chunk => fs.appendFileSync(stdoutPath, sanitizeText(chunk.toString(), ROOT), 'utf8'));
    child.stderr?.on('data', chunk => fs.appendFileSync(stderrPath, sanitizeText(chunk.toString(), ROOT), 'utf8'));

    originalBounds = await electronApp.evaluate(({ BrowserWindow }) => {
      const win = BrowserWindow.getAllWindows()[0];
      return win ? win.getBounds() : null;
    });
    originalMode = await page.evaluate(() => localStorage.getItem('rush-id-maker:workflow-mode:v1'));

    await page.exposeFunction('__rushLdcRecordInteraction', payload => {
      const safe = { ...payload };
      if (safe.key && !SAFE_KEYS.has(safe.key)) safe.key = '<REDACTED_PRINTABLE>';
      delete safe.value;
      record(safe);
    });
    await page.evaluate(() => {
      const describe = (el) => {
        if (!el || !el.tagName) return { tag: null, protected: false };
        const inputType = el instanceof HTMLInputElement ? (el.type || 'text') : null;
        const protectedType = ['password','text','search','email','tel','number'].includes(inputType || '');
        return {
          id: el.id || null,
          tag: el.tagName.toLowerCase(),
          role: el.getAttribute('role') || null,
          ariaLabel: el.getAttribute('aria-label') || null,
          inputType,
          protected: protectedType || Boolean(el.closest('[data-sensitive="true"]'))
        };
      };
      document.addEventListener('click', event => {
        const target = describe(event.target.closest?.('button,summary,input,select,a,[role]') || event.target);
        window.__rushLdcRecordInteraction({ type: 'mouse-click', target, x: Math.round(event.clientX), y: Math.round(event.clientY) });
      }, true);
      document.addEventListener('focusin', event => window.__rushLdcRecordInteraction({ type: 'focus-change', target: describe(event.target) }), true);
      document.addEventListener('keydown', event => {
        const printable = event.key && event.key.length === 1;
        window.__rushLdcRecordInteraction({ type: 'keyboard', target: describe(event.target), key: printable ? '<REDACTED_PRINTABLE>' : event.key });
      }, true);
      document.addEventListener('input', event => window.__rushLdcRecordInteraction({ type: 'input-event', target: describe(event.target), protected: true }), true);
    });

    const isolatedPath = await electronApp.evaluate(({ app }) => app.getPath('userData'));
    if (path.resolve(isolatedPath) !== path.resolve(sandboxUserData)) throw new Error('Automation did not receive the isolated session userData path.');
    report.environment.isolatedUserData = '<SESSION_SANDBOX_USER_DATA>';
    record({ type: 'precondition', control: 'isolated-user-data', result: 'PASS' });

    async function snapshot(step, suffix = '') {
      const file = path.join(screenshotDir, `${String(report.steps.length + 1).padStart(3, '0')}-${safeName(step.id)}${suffix ? `-${safeName(suffix)}` : ''}.png`);
      await page.screenshot({ path: file, fullPage: false });
      report.artifacts.screenshots.push({ path: relative(file, sessionDir), sha256: sha256(file), reviewStatus: 'REQUIRED' });
      return file;
    }

    async function runPrintPdfRegression(step) {
      const proofDir = ensureDir(path.join(automationDir, 'print-pdf'));
      const rasterDataUrl = await page.evaluate(() => {
        if (typeof renderPrintTestPage !== 'function') throw new Error('Production 4x6 calibration raster generator is unavailable.');
        return renderPrintTestPage();
      });
      const raster = decodePngDataUrl(rasterDataUrl);
      const rasterPath = path.join(proofDir, 'calibration-raster-1800x1200.png');
      fs.writeFileSync(rasterPath, raster.buffer);

      const printEngine = new PrintEngine();
      const paper = { id: '4x6', name: '4 x 6 in', widthIn: PRINT_PDF_EXPECTED.paperWidthIn, heightIn: PRINT_PDF_EXPECTED.paperHeightIn };
      const html = printEngine.buildHtml({
        pages: [rasterDataUrl],
        paper,
        calibration: { scaleX: 1, scaleY: 1, offsetXIn: 0, offsetYIn: 0 },
        copies: 1
      });
      const htmlPath = path.join(proofDir, 'print-proof.html');
      fs.writeFileSync(htmlPath, html, 'utf8');
      const pdfPath = path.join(proofDir, 'rush-id-maker-4x6-print-proof.pdf');

      const pdfBase64 = await electronApp.evaluate(async ({ BrowserWindow }, payload) => {
        const proofWindow = new BrowserWindow({
          show: false,
          width: 900,
          height: 700,
          webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false }
        });
        try {
          await proofWindow.loadFile(payload.htmlPath);
          await new Promise(resolve => setTimeout(resolve, 150));
          const data = await proofWindow.webContents.printToPDF({
            printBackground: true,
            scale: 1,
            pageSize: { width: payload.widthIn, height: payload.heightIn },
            margins: { top: 0, bottom: 0, left: 0, right: 0 },
            preferCSSPageSize: true
          });
          return Buffer.from(data).toString('base64');
        } finally {
          if (!proofWindow.isDestroyed()) proofWindow.destroy();
        }
      }, { htmlPath, widthIn: PRINT_PDF_EXPECTED.paperWidthIn, heightIn: PRINT_PDF_EXPECTED.paperHeightIn });

      const pdfBuffer = Buffer.from(pdfBase64, 'base64');
      fs.writeFileSync(pdfPath, pdfBuffer);
      const proof = validatePrintPdfEvidence({ rasterDataUrl, pdfBuffer });
      proof.release = CURRENT_RELEASE;
      proof.sessionId = report.sessionId;
      proof.stepId = step.id;
      proof.generatedAt = now();
      proof.artifacts = {
        raster: { path: relative(rasterPath, sessionDir), sha256: sha256(rasterPath), reviewStatus: 'REQUIRED', syntheticFixture: true },
        html: { path: relative(htmlPath, sessionDir), sha256: sha256(htmlPath), syntheticFixture: true },
        pdf: { path: relative(pdfPath, sessionDir), sha256: sha256(pdfPath), syntheticFixture: true }
      };
      const proofReportPath = path.join(proofDir, 'print-pdf-report.json');
      writeJson(proofReportPath, proof);
      proof.artifacts.report = { path: relative(proofReportPath, sessionDir), sha256: sha256(proofReportPath) };
      report.artifacts.printPdf = {
        status: proof.status,
        report: proof.artifacts.report,
        pdf: proof.artifacts.pdf,
        raster: proof.artifacts.raster,
        pageCount: proof.pdf.pageCount,
        mediaBoxes: proof.pdf.mediaBoxes,
        physicalPrinterStatus: proof.physicalPrinterStatus
      };
      record({ type: 'print-pdf-regression', control: 'production-calibration-raster-to-pdf', stepId: step.id, result: proof.status, pageCount: proof.pdf.pageCount, physicalPrinterStatus: proof.physicalPrinterStatus });
      if (proof.status !== 'PASS') {
        const failures = proof.checks.filter(check => check.status === 'FAIL').map(check => `${check.id}:${check.name}`).join(', ');
        throw new Error(`Print-to-PDF regression failed: ${failures || 'unknown validation failure'}.`);
      }
      return proof;
    }

    async function runHistoryReprintRegression(step) {
      const sourceJobId = `AUTO-HIST-${String(report.sessionId || 'SESSION').replace(/[^A-Za-z0-9_-]/g, '').slice(-24)}`;
      const missingJobId = `${sourceJobId}-MISSING`;
      const seeded = await page.evaluate(async ({ sourceJobId, missingJobId }) => {
        const makePngBytes = async () => {
          const canvas = document.createElement('canvas');
          canvas.width = 600; canvas.height = 600;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 600, 600);
          ctx.fillStyle = '#222222'; ctx.fillRect(180, 120, 240, 360);
          ctx.fillStyle = '#888888'; ctx.beginPath(); ctx.arc(300, 210, 70, 0, Math.PI * 2); ctx.fill();
          const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
          return new Uint8Array(await blob.arrayBuffer());
        };
        const bytes = await makePngBytes();
        const asset = await window.RushIDAPI.savePhotoVault(sourceJobId, 'source', bytes);
        if (!asset?.ok) throw new Error(`Could not seed History/Reprint photo fixture: ${asset?.error || asset?.reason || 'unknown error'}`);
        const fixture = {
          jobId: sourceJobId,
          createdAt: '2026-09-30T00:00:00.000Z',
          customer: { name: 'Automation Fixture', mobile: '000', reference: 'History/Reprint Gate' },
          source: { fileName: 'automation-fixture.png', width: 600, height: 600 },
          status: 'printed',
          snapshot: {
            idSetup: { templateId: 'two-inch', template: { id: 'two-inch', name: '2 × 2 in', widthIn: 2, heightIn: 2, unit: 'in', category: 'Common' }, width: 2, height: 2, orientation: 'auto' },
            processing: { backgroundMode: 'white', backgroundColor: '#ffffff', backgroundChoice: 'keep', backgroundEngine: 'modnet', edgeCleanup: 0.5, protectSubjectCore: true, processedMatteAvailable: false, editor: { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0, brightness: 0, contrast: 0, saturation: 0 }, faceSafe: false, faceGuide: null, faceAnalysis: null, eyeLineY: null, targetEyeLine: 0.4, showGuides: false, matteEdits: [] },
            package: { items: [{ width: 2, height: 2, quantity: 2, orientationMode: 'auto', templateId: 'two-inch', templateName: '2 × 2 in' }], margin: 0.05, gap: 0.05, spacingMode: 'manual', rotate: 'smart', currentSheet: 0 },
            printing: { mode: 'windows-dialog', paper: { id: '4x6', widthIn: 6, heightIn: 4 }, dpi: 300, copies: 1, actualSizePercent: 100 }
          },
          assets: { source: true, processed: false, sourceMime: 'image/png', processedMime: '' }
        };
        const saved = await window.RushIDAPI.saveJobHistory(fixture);
        if (!saved?.ok) throw new Error(`Could not seed History/Reprint fixture: ${saved?.error || 'unknown error'}`);
        const missing = { ...fixture, jobId: missingJobId, customer: { ...fixture.customer, name: 'Missing Photo Fixture' }, assets: { source: true, processed: false, sourceMime: 'image/png', processedMime: '' } };
        const missingSaved = await window.RushIDAPI.saveJobHistory(missing);
        if (!missingSaved?.ok) throw new Error(`Could not seed missing-photo fixture: ${missingSaved?.error || 'unknown error'}`);
        const before = await window.RushIDAPI.getJobHistory(sourceJobId);
        const beforePhoto = await window.RushIDAPI.readPhotoVault(sourceJobId, 'source');
        return { beforeJson: JSON.stringify(before.record), beforePhoto: beforePhoto.data };
      }, { sourceJobId, missingJobId });

      await page.locator('#customerHistory').evaluate(el => { el.open = true; });
      await page.locator('#historySearch').fill(sourceJobId);
      await page.locator('#historyRefresh').click();
      const reprintButton = page.locator(`[data-reprint-job="${sourceJobId}"]`).first();
      await reprintButton.waitFor({ state: 'visible', timeout: 7000 });
      await reprintButton.click();
      await page.waitForFunction(() => document.body.dataset.workflowStep === '3', null, { timeout: 7000 });
      const activeJobId = (await page.locator('#jobIdBadge').textContent() || '').trim();
      if (!activeJobId || activeJobId === sourceJobId) throw new Error('Reprint did not allocate an isolated activeJobId.');

      await page.locator('#zoom').evaluate(el => { el.value = '1.20'; el.dispatchEvent(new Event('input', { bubbles: true })); });
      const quantityInput = page.locator('#quantity');
      await quantityInput.waitFor({ state: 'visible', timeout: 7000 });
      await quantityInput.fill('1');
      const addButton = page.locator('#add');
      await addButton.waitFor({ state: 'visible', timeout: 7000 });
      await addButton.click();
      if (await page.locator('#step3Continue').isDisabled()) throw new Error('Step 3 did not become ready after restored reprint package review.');
      await page.locator('#step3Continue').click();
      await page.waitForFunction(() => document.body.dataset.workflowStep === '4', null, { timeout: 7000 });
      await page.waitForTimeout(900);

      const validated = await page.evaluate(async ({ sourceJobId, activeJobId, beforeJson, beforePhoto }) => {
        const sourceAfter = await window.RushIDAPI.getJobHistory(sourceJobId);
        const active = await window.RushIDAPI.getJobHistory(activeJobId);
        const sourcePhotoAfter = await window.RushIDAPI.readPhotoVault(sourceJobId, 'source');
        const activePhoto = await window.RushIDAPI.readPhotoVault(activeJobId, 'source');
        return {
          sourceUnchanged: JSON.stringify(sourceAfter.record) === beforeJson,
          sourcePhotoUnchanged: sourcePhotoAfter.data === beforePhoto,
          activeFound: !!active?.record,
          activeSourceJobId: active?.record?.snapshot?.reprint?.sourceJobId || null,
          activeRecordedJobId: active?.record?.jobId || null,
          activeZoom: Number(active?.record?.snapshot?.processing?.editor?.zoom),
          activeQuantity: Number(active?.record?.snapshot?.package?.items?.[0]?.quantity),
          activePhotoFound: !!activePhoto?.found
        };
      }, { sourceJobId, activeJobId, beforeJson: seeded.beforeJson, beforePhoto: seeded.beforePhoto });
      if (!validated.sourceUnchanged) throw new Error('Historical source record changed during reprint.');
      if (!validated.sourcePhotoUnchanged) throw new Error('Historical source photo changed during reprint.');
      if (!validated.activeFound || validated.activeRecordedJobId !== activeJobId) throw new Error('Active reprint history record was not created under activeJobId.');
      if (validated.activeSourceJobId !== sourceJobId) throw new Error('Active reprint record did not preserve sourceJobId linkage.');
      if (Math.abs(validated.activeZoom - 1.2) > 0.001) throw new Error('Reprint framing edit was not isolated in the active working copy.');
      if (validated.activeQuantity !== 3) throw new Error('Reprint package edit was not isolated in the active working copy.');
      if (!validated.activePhotoFound) throw new Error('Reprint photo was not copied to the active working identity.');

      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.locator('#customerHistory').evaluate(el => { el.open = true; });
      await page.locator('#historySearch').fill(activeJobId);
      await page.locator('#historyRefresh').click();
      const relationText = (await page.locator('#historyResults').textContent() || '');
      if (!relationText.includes(`Reprint of ${sourceJobId}`)) throw new Error('History did not display the source/reprint relationship.');

      await page.locator('#historySearch').fill(missingJobId);
      await page.locator('#historyRefresh').click();
      const missingButton = page.locator(`[data-reprint-job="${missingJobId}"]`).first();
      await missingButton.waitFor({ state: 'visible', timeout: 7000 });
      await missingButton.click();
      await page.waitForFunction(() => (document.querySelector('#message')?.textContent || '').includes('no longer available'), null, { timeout: 7000 });
      const missingMessage = (await page.locator('#message').textContent() || '').trim();
      if (!missingMessage.includes('cannot be reprinted')) throw new Error('Missing-photo reprint did not fail with operator-readable guidance.');

      record({ type: 'history-reprint-regression', control: '#customerHistory', stepId: step.id, result: 'PASS', sourceJobId, activeJobId });
      return { sourceJobId, activeJobId, validated, missingJobId };
    }

    async function runAiPhotoUatRegression(step) {
      const fixtureDir = path.join(ROOT, 'tools', 'ldc', 'fixtures', 'ai-photo-uat');
      const manifestPath = path.join(fixtureDir, 'manifest.json');
      if (!fs.existsSync(manifestPath)) throw new Error('AI Photo UAT fixture manifest is missing.');
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const uatDir = ensureDir(path.join(automationDir, 'ai-photo-uat'));
      const results = [];
      const runCase = async (testCase, runNumber) => {
        const filePath = path.join(fixtureDir, testCase.file);
        if (!fs.existsSync(filePath)) throw new Error(`${testCase.id} fixture is missing: ${testCase.file}`);
        if (testCase.sha256 && sha256(filePath) !== testCase.sha256) throw new Error(`${testCase.id} fixture SHA-256 mismatch.`);

        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.locator('#file').setInputFiles(filePath);
        await page.waitForFunction(() => (document.querySelector('#photoState')?.textContent || '').startsWith('Loaded:'), null, { timeout: 15000 });
        await page.waitForFunction(() => !(document.querySelector('#step1Continue')?.disabled), null, { timeout: 7000 });
        await page.locator('#step1Continue').click();
        await page.waitForFunction(() => document.body.dataset.workflowStep === '2', null, { timeout: 7000 });

        // Face detection is part of this acceptance suite. Trigger the production control
        // without opening the advanced details panel; the same production click handler runs.
        const priorFaceEventIds = await page.evaluate(async () => (await window.RushDiagnostics.snapshot())
          .filter(e => e.category === 'FACE' && e.message === 'Local detection response received').map(e => e.id));
        await page.locator('#detectFace').evaluate(el => el.click());
        await page.waitForFunction(() => {
          const b = document.querySelector('#detectFace');
          return b && !b.disabled && b.textContent.includes('Detect Face & Eyes Locally');
        }, null, { timeout: 45000 });
        await page.waitForTimeout(250);

        const observed = await page.evaluate(async priorIds => {
          let fresh = [];
          for (let attempt = 0; attempt < 20; attempt++) {
            fresh = (await window.RushDiagnostics.snapshot()).filter(e => e.category === 'FACE' &&
              e.message === 'Local detection response received' && !priorIds.includes(e.id));
            if (fresh.length) break;
            await new Promise(resolve => setTimeout(resolve, 100));
          }
          let detection = null;
          if (fresh.length === 1) {
            try { detection = JSON.parse(fresh[0].details); } catch {}
          }
          const panel = document.querySelector('#aiQualityInspector');
          const faceStatus = (document.querySelector('#faceDetectStatus')?.textContent || '').trim();
          const aiStatus = (document.querySelector('#aiStatus')?.textContent || '').trim();
          return {
            status: panel?.dataset?.status || '',
            badge: (document.querySelector('#aiQualityBadge')?.textContent || '').trim(),
            summary: (document.querySelector('#aiQualitySummary')?.textContent || '').trim(),
            checks: (document.querySelector('#aiQualityChecks')?.textContent || '').replace(/\\s+/g, ' ').trim(),
            issues: (document.querySelector('#aiQualityIssues')?.textContent || '').replace(/\\s+/g, ' ').trim(),
            faceStatus,
            aiStatus,
            detectorVersion: detection?.detector || null,
            faceDetected: detection?.found === true && /^(Face detected locally|Face and eye line detected locally)/i.test(faceStatus)
          };
        }, priorFaceEventIds);

        const expectedStatus = String(testCase.expectedStatus || '').toUpperCase();
        const statusOk = observed.status === expectedStatus;
        const faceOk = observed.faceDetected === true;
        const providerOk = observed.detectorVersion === 'yunet-local-0.9.17';
        const issueNeedle = String(testCase.expectedIssueContains || '').trim();
        const issueOk = !issueNeedle || observed.issues.toLowerCase().includes(issueNeedle.toLowerCase());
        const pass = statusOk && faceOk && issueOk && providerOk;

        const shotPath = path.join(uatDir, `${testCase.id}-run${runNumber}.png`);
        await page.screenshot({ path: shotPath, fullPage: false });
        report.artifacts.screenshots.push({ path: relative(shotPath, sessionDir), sha256: sha256(shotPath), reviewStatus: 'REQUIRED', aiPhotoUat: true, testId: testCase.id, run: runNumber });

        const row = {
          id: testCase.id,
          label: testCase.label,
          run: runNumber,
          fixture: testCase.file,
          fixtureSha256: sha256(filePath),
          expectedStatus,
          expectedIssueContains: testCase.expectedIssueContains || null,
          observed,
          checks: { statusOk, faceOk, issueOk, providerOk },
          status: pass ? 'PASS' : 'FAIL',
          screenshot: relative(shotPath, sessionDir)
        };
        results.push(row);
        record({ type: 'ai-photo-uat-case', control: '#aiQualityInspector', stepId: step.id, testId: testCase.id, run: runNumber, result: row.status, expectedStatus, observedStatus: observed.status, faceDetected: observed.faceDetected });
        emit({ type: 'ai-photo-uat-case', id: testCase.id, name: testCase.label, run: runNumber, status: row.status, expectedStatus, observedStatus: observed.status });
        // Do not stop on the first failed portrait. The focused UAT must exercise every
        // representative case so a single run produces the complete failure matrix.
      };

      for (const testCase of manifest.cases || []) {
        const repeats = Math.max(1, Number(testCase.repeats) || 1);
        for (let runNumber = 1; runNumber <= repeats; runNumber += 1) {
          try {
            await runCase(testCase, runNumber);
          } catch (error) {
            // Do not expose raw browser exceptions or capture potentially stale pixels.
            // A run that cannot complete is a failed case, never a skipped case.
            if (!results.some(item => item.id === testCase.id && item.run === runNumber)) {
              results.push({
                id: testCase.id, label: testCase.label, run: runNumber,
                fixture: testCase.file, fixtureSha256: null,
                expectedStatus: String(testCase.expectedStatus || '').toUpperCase(),
                expectedIssueContains: testCase.expectedIssueContains || null,
                observed: null, checks: { statusOk: false, faceOk: false, issueOk: false, providerOk: false },
                status: 'FAIL', screenshot: null, failureReason: 'CASE_EXECUTION_ERROR'
              });
            } else {
              const row = results.find(item => item.id === testCase.id && item.run === runNumber);
              row.status = 'FAIL';
              row.failureReason = 'CASE_EXECUTION_ERROR';
            }
            record({ type: 'ai-photo-uat-case-error', stepId: step.id, testId: testCase.id, run: runNumber, result: 'FAIL' });
            emit({ type: 'ai-photo-uat-case', id: testCase.id, name: testCase.label, run: runNumber, status: 'FAIL' });
          }
        }
      }

      const originalRuns = results.filter(item => item.id === 'AI-UAT-000');
      const originalStable = originalRuns.length === 2 && originalRuns.every(item => item.status === 'PASS' && item.observed && item.observed.status === originalRuns[0].observed?.status && item.observed.badge === originalRuns[0].observed?.badge);
      const complete = results.length === 8 && new Set(results.map(item => item.id)).size === 7;

      const uatReport = {
        schemaVersion: 1,
        suiteId: manifest.suiteId,
        release: CURRENT_RELEASE,
        sessionId: report.sessionId,
        generatedAt: now(),
        status: complete && results.every(item => item.status === 'PASS') && originalStable ? 'PASS' : 'FAIL',
        uniqueCaseCount: new Set(results.map(item => item.id)).size,
        runCount: results.length,
        originalStable,
        yuNetRunCount: results.filter(item => item.checks.providerOk && item.checks.faceOk).length,
        results
      };
      const resultPath = path.join(uatDir, 'ai-photo-uat-report.json');
      writeJson(resultPath, uatReport);
      report.artifacts.aiPhotoUat = {
        status: uatReport.status,
        report: { path: relative(resultPath, sessionDir), sha256: sha256(resultPath) },
        uniqueCaseCount: uatReport.uniqueCaseCount,
        runCount: uatReport.runCount,
        yuNetRunCount: uatReport.yuNetRunCount,
        originalStable
      };
      if (uatReport.status !== 'PASS') {
        const failedIds = [...new Set(results.filter(item => item.status !== 'PASS').map(item => item.id))];
        throw new Error(`Seven-photo AI UAT completed all cases but failed: ${failedIds.join(', ') || 'repeatability check'}. See ${relative(resultPath, sessionDir)}.`);
      }
      return uatReport;
    }

    async function runStep(step) {
      const started = Date.now();
      const result = { id: step.id, name: step.name, action: step.action, status: 'RUNNING', startedAt: now(), durationMs: 0, evidence: [] };
      emit({ type: 'automation-step-start', id: step.id, name: step.name });
      record({ type: 'automation-action', control: step.selector || step.action, stepId: step.id, action: step.action });
      const loc = step.selector ? page.locator(step.selector).first() : null;
      const target = step.target ? page.locator(step.target).first() : null;
      try {
        switch (step.action) {
          case 'assertVisible': await loc.waitFor({ state: 'visible', timeout: 7000 }); break;
          case 'assertHidden': await loc.waitFor({ state: 'hidden', timeout: 7000 }); break;
          case 'assertText': {
            await loc.waitFor({ state: 'visible', timeout: 7000 });
            const value = (await loc.textContent() || '').trim();
            if (value !== step.value) throw new Error(`Expected text ${JSON.stringify(step.value)}; got ${JSON.stringify(value)}.`);
            break;
          }
          case 'assertTextContains': {
            await loc.waitFor({ state: 'visible', timeout: 7000 });
            const value = (await loc.textContent() || '').trim();
            if (!value.includes(step.value)) throw new Error(`Expected text to contain ${JSON.stringify(step.value)}; got ${JSON.stringify(value)}.`);
            break;
          }
          case 'assertTextNotContainsAny': {
            await loc.waitFor({ state: 'visible', timeout: 7000 });
            const value = (await loc.textContent() || '').trim();
            const identityStep = (plan.steps || []).find(candidate => candidate.id === 'AUTO-002' && candidate.action === 'assertText');
            const currentReleaseLabel = identityStep?.value || '';
            const stale = findStaleReleaseText(value, step.values || [], currentReleaseLabel);
            if (stale) throw new Error(`Unexpected stale text ${JSON.stringify(stale)} found in ${step.selector}.`);
            break;
          }
          case 'clickAssertAttribute': {
            await loc.click({ timeout: 7000 });
            const attributeSelector = step.target || step.selector;
            await page.waitForFunction(([selector, name, value]) => document.querySelector(selector)?.getAttribute(name) === value, [attributeSelector, step.attribute, step.value], { timeout: 7000 });
            break;
          }
          case 'clickAssertVisible':
            await loc.click({ timeout: 7000 }); await target.waitFor({ state: 'visible', timeout: 7000 }); break;
          case 'clickAssertHidden':
            await loc.click({ timeout: 7000 }); await target.waitFor({ state: 'hidden', timeout: 7000 }); break;
          case 'assertAttribute': {
            const value = await loc.getAttribute(step.attribute);
            if (value !== step.value) throw new Error(`Expected ${step.attribute}=${JSON.stringify(step.value)}; got ${JSON.stringify(value)}.`);
            break;
          }
          case 'screenshot': break;
          case 'pressAssertHidden':
            await page.keyboard.press(step.key); await loc.waitFor({ state: 'hidden', timeout: 7000 }); break;
          case 'assertFocused': {
            const focused = await page.evaluate(selector => document.activeElement === document.querySelector(selector), step.selector);
            if (!focused) throw new Error(`Expected ${step.selector} to have focus.`);
            break;
          }
          case 'resizeAssertNoOverflow':
            await electronApp.evaluate(({ BrowserWindow }, size) => { const win = BrowserWindow.getAllWindows()[0]; if (win) win.setSize(size.width, size.height); }, { width: step.width, height: step.height });
            await page.waitForTimeout(150);
            if (!(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2))) throw new Error('Horizontal overflow detected at the tested viewport.');
            break;
          case 'resize':
            await electronApp.evaluate(({ BrowserWindow }, size) => { const win = BrowserWindow.getAllWindows()[0]; if (win) win.setSize(size.width, size.height); }, { width: step.width, height: step.height });
            await page.waitForTimeout(150); break;
          case 'printPdfRegression': {
            const proof = await runPrintPdfRegression(step);
            result.evidence.push(proof.artifacts.raster.path, proof.artifacts.pdf.path, proof.artifacts.report.path);
            break;
          }
          case 'historyReprintRegression': {
            await runHistoryReprintRegression(step);
            break;
          }
          case 'aiPhotoUatRegression': {
            const uat = await runAiPhotoUatRegression(step);
            result.evidence.push(...(uat?.results?.map(item => item.screenshot).filter(Boolean) || []));
            break;
          }
          case 'printStatusCoherenceRegression': {
            const statusTitle = page.locator('#monitorStatusTitle');
            const statusBadge = page.locator('#monitorCount');
            await page.evaluate(() => window.DiagnosticMonitor?.emit('INFO', 'PRINT', 'Print job submission started', { automation: true }));
            await page.waitForFunction(() => document.querySelector('#monitorStatusTitle')?.textContent === 'Preparing print task');
            await page.evaluate(() => window.DiagnosticMonitor?.emit('SUCCESS', 'PRINT', 'Print job submitted', { automation: true }));
            await page.waitForFunction(() => document.querySelector('#monitorStatusTitle')?.textContent === 'Print task ready');
            await page.waitForFunction(() => document.querySelector('#monitorCount')?.textContent === 'Ready');
            await page.evaluate(() => window.DiagnosticMonitor?.emit('INFO', 'PRINT', 'Print raster preparation started', { automation: true, supportTelemetry: true }));
            await page.waitForTimeout(250);
            const finalTitle = await statusTitle.textContent();
            const finalBadge = await statusBadge.textContent();
            if (finalTitle !== 'Print task ready' || finalBadge !== 'Ready') {
              throw new Error(`Print status coherence regression: expected ready/Ready after raster telemetry, got ${JSON.stringify(finalTitle)}/${JSON.stringify(finalBadge)}.`);
            }
            break;
          }
          default: throw new Error(`Unsupported automation action: ${step.action}`);
        }
        const shot = await snapshot(step, step.action === 'screenshot' ? step.nameHint : 'after');
        result.evidence.push(relative(shot, sessionDir));
        result.status = 'PASS';
        record({ type: 'assertion', control: step.selector || step.action, stepId: step.id, result: 'PASS' });
        emit({ type: 'automation-step-end', id: step.id, name: step.name, status: 'PASS' });
      } catch (error) {
        result.status = 'FAIL';
        result.error = sanitizeText(error?.message || String(error), ROOT);
        try { const shot = await snapshot(step, 'failure'); result.evidence.push(relative(shot, sessionDir)); } catch {}
        record({ type: 'assertion', control: step.selector || step.action, stepId: step.id, result: 'FAIL' });
        emit({ type: 'automation-step-end', id: step.id, name: step.name, status: 'FAIL', error: result.error });
        throw Object.assign(new Error(result.error), { stepResult: result });
      } finally {
        result.durationMs = Date.now() - started;
        result.finishedAt = now();
        report.steps.push(result);
      }
    }

    for (const step of plan.steps) {
      if (failed) break;
      try { await runStep(step); }
      catch { failed = true; }
    }
    if (failed) {
      const completedIds = new Set(report.steps.map(s => s.id));
      for (const step of plan.steps) {
        if (!completedIds.has(step.id)) report.steps.push({ id: step.id, name: step.name, action: step.action, status: 'BLOCKED', reason: 'Stopped safely after an earlier unexpected state.' });
      }
    }
    report.status = failed ? 'FAIL' : 'PASS';
  } catch (error) {
    report.status = 'FAIL';
    report.error = sanitizeText(error?.stack || error?.message || String(error), ROOT);
    process.stderr.write(`${report.error}\n`);
  } finally {
    report.cleanup.attempted = true;
    try {
      if (page && originalMode !== null) await page.evaluate(mode => localStorage.setItem('rush-id-maker:workflow-mode:v1', mode), originalMode);
      if (electronApp && originalBounds) await electronApp.evaluate(({ BrowserWindow }, bounds) => { const win = BrowserWindow.getAllWindows()[0]; if (win) win.setBounds(bounds); }, originalBounds);
    } catch {}
    try {
      if (context && tracingStarted) {
        await context.tracing.stop({ path: tracePath });
        if (fs.existsSync(tracePath)) report.artifacts.trace = { path: relative(tracePath, sessionDir), sha256: sha256(tracePath), reviewStatus: 'REQUIRED' };
      }
    } catch (error) { report.artifacts.trace = { status: 'COLLECTION_FAILED', error: sanitizeText(error?.message || String(error), ROOT) }; }
    try { if (electronApp) await electronApp.close(); } catch {}

    try {
      const logsDir = path.join(sandboxUserData, 'logs');
      if (fs.existsSync(logsDir)) {
        for (const name of fs.readdirSync(logsDir)) {
          const source = path.join(logsDir, name);
          if (!fs.statSync(source).isFile()) continue;
          const dest = path.join(runtimeDir, safeName(name));
          fs.copyFileSync(source, dest);
          report.artifacts.appRuntimeLogs.push({ path: relative(dest, sessionDir), sha256: sha256(dest) });
        }
      }
    } catch (error) { report.artifacts.appRuntimeCollectionError = sanitizeText(error?.message || String(error), ROOT); }

    try { fs.rmSync(sandboxUserData, { recursive: true, force: true }); } catch {}
    report.cleanup.sandboxUserDataRemoved = !fs.existsSync(sandboxUserData);
    report.cleanup.status = report.cleanup.sandboxUserDataRemoved ? 'PASS' : 'FAIL';
    if (!report.cleanup.sandboxUserDataRemoved && report.status === 'PASS') report.status = 'FAIL';
    report.finishedAt = now();
    writeJson(reportPath, report);
    emit({ type: 'automation-finish', status: report.status, passed: report.steps.filter(s => s.status === 'PASS').length, failed: report.steps.filter(s => s.status === 'FAIL').length, blocked: report.steps.filter(s => s.status === 'BLOCKED').length, cleanup: report.cleanup.status });
  }

  process.exitCode = report.status === 'PASS' || report.status === 'NOT_APPLICABLE' ? 0 : 1;
}

main().catch(error => { console.error(error?.stack || error); process.exitCode = 1; });

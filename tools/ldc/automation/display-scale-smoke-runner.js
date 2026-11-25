#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { inspectWindowHandle, captureWindowHandle } = require('../lib/winapp-ui-automation');

const ROOT = path.resolve(__dirname, '..', '..', '..');

function arg(name, fallback = null) {
  const index = process.argv.indexOf(name);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}
function ensureDir(dir) { fs.mkdirSync(dir, { recursive: true }); return dir; }
function sha256(file) { return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'); }
function writeJson(file, value) { fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8'); }
function rel(file, root) { return path.relative(root, file).replace(/\\/g, '/'); }
function now() { return new Date().toISOString(); }

async function main() {
  const targetPercent = Number(arg('--target-percent'));
  const sessionDir = path.resolve(arg('--session-dir') || '');
  const outputDir = ensureDir(path.join(sessionDir, 'display-scaling', `${targetPercent}`));
  const sandboxUserData = path.join(outputDir, 'sandbox-user-data');
  const reportPath = path.join(outputDir, 'app-scale-report.json');
  const screenshotPath = path.join(outputDir, `rush-id-maker-${targetPercent}-percent.jpg`);
  const report = {
    schemaVersion: 1,
    project: 'Rush ID Maker',
    release: JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version,
    targetPercent,
    startedAt: now(),
    finishedAt: null,
    status: 'RUNNING',
    dpr: null,
    layout: null,
    screenshot: null,
    foreground: { ok: true, status: 'NOT_REQUIRED_FOR_WGC', requiredForAcceptance: false },
    windowAutomation: null,
    nativeCapture: null,
    settingsObstructingDuringCapture: false,
    operatorDwellMs: Number(arg('--operator-dwell-ms', '2400')),
    cleanup: { status: 'PENDING' }
  };

  let electronApp = null;
  try {
    if (process.platform !== 'win32') {
      report.status = 'NOT_APPLICABLE';
      report.reason = 'Native display-scaling smoke validation runs only on Windows.';
      report.finishedAt = now();
      writeJson(reportPath, report);
      process.stdout.write(`${JSON.stringify(report)}\n`);
      return;
    }

    const { _electron } = require(require.resolve('playwright-core', { paths: [ROOT] }));
    const electronExecutable = require(require.resolve('electron', { paths: [ROOT] }));
    ensureDir(sandboxUserData);
    const env = {
      ...process.env,
      RUSH_ID_AUTOMATION_USER_DATA: sandboxUserData,
      RUSH_ID_AUTOMATION_ACTIVE: '1',
      RUSH_ID_DISPLAY_SCALE_TEST: String(targetPercent)
    };
    delete env.ELECTRON_RUN_AS_NODE;

    electronApp = await _electron.launch({
      executablePath: electronExecutable,
      args: [ROOT],
      cwd: ROOT,
      env,
      timeout: 30000,
      artifactsDir: outputDir
    });
    const page = await electronApp.firstWindow({ timeout: 20000 });
    const nativeHandleHex = await electronApp.evaluate(({ BrowserWindow }) => {
      const win = BrowserWindow.getAllWindows()[0];
      if (!win) return null;
      win.maximize();
      win.show();
      win.moveTop?.();
      win.focus();
      const handle = win.getNativeWindowHandle();
      let value = 0n;
      for (let i = handle.length - 1; i >= 0; i -= 1) value = (value << 8n) | BigInt(handle[i]);
      return `0x${value.toString(16).toUpperCase()}`;
    });
    await page.bringToFront();
    await page.waitForTimeout(450);

    // v0.12.106: acceptance evidence is based on exact-HWND Microsoft UI Automation
    // plus Windows.Graphics.Capture. Foregrounding remains operator convenience only.
    const windowAutomation = await inspectWindowHandle(nativeHandleHex, { timeoutMs: 30000 });
    report.windowAutomation = {
      ...windowAutomation,
      role: 'Rush ID Maker',
      nativeHandleHex,
      targetPercent,
      evidenceStrategy: 'exact-hwnd-uia-plus-winapp-record-wgc'
    };
    if (!report.windowAutomation.ok) throw new Error(`Rush ID Maker native-window verification failed at ${targetPercent}%.`);
    const toggle = page.locator('#toggleDiagnostics');
    if (await toggle.count()) {
      const expanded = await toggle.getAttribute('aria-expanded');
      if (expanded !== 'true') await toggle.click();
    }
    await page.waitForTimeout(350);

    // Presentation-only fixture: expose the actual Step 3 Frame & Package hierarchy changed by
    // v0.12.102/v0.12.103. This validates the operator-visible preset controls at each real Windows
    // scale rather than reusing the older Step 4 Print readiness fixture.
    const standardMode = page.locator('#standardMode');
    if (await standardMode.count()) await standardMode.click();
    await page.evaluate(() => {
      if (typeof window.enterWorkflowStep !== 'function') {
        throw new Error('SCALING_FIXTURE_WORKFLOW_API_MISSING');
      }
      const entered = window.enterWorkflowStep(3, { allowLocked: true });
      if (!entered || document.body.dataset.workflowStep !== '3') {
        throw new Error('SCALING_FIXTURE_STEP3_ENTRY_FAILED');
      }
      const manage = document.getElementById('packagePresetManage');
      if (manage) manage.open = true;
      const sheetLayout = document.getElementById('packageOptions');
      if (sheetLayout) sheetLayout.open = false;
      const select = document.getElementById('packagePresetSelect');
      if (select && select.options.length < 2) {
        const opt = document.createElement('option');
        opt.value = 'scale-fixture';
        opt.textContent = 'Sample package preset';
        select.appendChild(opt);
      }
      document.querySelector('.packagePresetPanel')?.scrollIntoView({ block: 'center' });
    });
    await page.waitForTimeout(250);
    // Keep the Step 3 presentation visible long enough for the operator to
    // inspect the real scaled hierarchy, not only the captured screenshot.
    await page.waitForTimeout(Math.max(1200, Math.min(5000, report.operatorDwellMs)));

    const layout = await page.evaluate(() => {
      const ids = [
        'diagnosticMonitor','monitorBody','monitorStatusTitle','monitorStatusMessage','monitorNextAction',
        'clearDiagnostics','copyDiagnostics','saveDiagnostics','toggleDiagnostics',
        'quantity','add','packagePresetSelect','loadPackagePreset','packagePresetManage',
        'packagePresetName','savePackagePreset','deletePackagePreset','packageOptions','packagePresetStatus'
      ];
      const viewport = { width: window.innerWidth, height: window.innerHeight, dpr: window.devicePixelRatio };
      const elements = {};
      const issues = [];
      const box = (el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
      };
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) { issues.push(`missing:${id}`); continue; }
        const rect = box(el);
        const style = getComputedStyle(el);
        const visible = style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
        elements[id] = { rect, visible, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight };
        if (!visible) issues.push(`not-visible:${id}`);
        if (rect.left < -2 || rect.right > viewport.width + 2) issues.push(`horizontal-clipping:${id}`);
        if (el.scrollWidth > el.clientWidth + 3) issues.push(`horizontal-overflow:${id}`);
      }
      const monitor = document.getElementById('diagnosticMonitor');
      if (monitor) {
        const r = monitor.getBoundingClientRect();
        if (r.top < -2 || r.bottom > viewport.height + 2) issues.push('vertical-clipping:diagnosticMonitor');
      }
      if (document.body.dataset.workflowStep !== '3') issues.push(`fixture-workflow-step:${document.body.dataset.workflowStep || 'unknown'}`);
      const packageStep = document.querySelector('.workflowStep[data-step="3"]');
      if (!packageStep?.classList.contains('current')) issues.push('fixture-step3-panel-not-current');
      const packagePresetPanel = document.querySelector('.packagePresetPanel');
      const manage = document.getElementById('packagePresetManage');
      const packageOptions = document.getElementById('packageOptions');
      const load = document.getElementById('loadPackagePreset');
      const save = document.getElementById('savePackagePreset');
      const del = document.getElementById('deletePackagePreset');
      if (!packagePresetPanel) issues.push('missing:.packagePresetPanel');
      if (manage && !manage.open) issues.push('preset-management-not-expanded');
      if (load && save && del) {
        const lr = box(load), sr = box(save), dr = box(del);
        if (lr.bottom > sr.top && Math.abs(lr.left - sr.left) < 4) issues.push('preset-load-save-overlap');
        if (sr.right > viewport.width + 2 || dr.right > viewport.width + 2) issues.push('preset-management-horizontal-clipping');
      }
      const sheetSummaryText = packageOptions?.querySelector('summary')?.textContent?.replace(/\s+/g, ' ').trim() || '';
      if (!/Sheet layout/i.test(sheetSummaryText)) issues.push('sheet-layout-label-missing');
      const presetHeadingText = packagePresetPanel?.querySelector('.packagePresetHeader')?.textContent?.replace(/\s+/g, ' ').trim() || '';
      if (!/Package presets/i.test(presetHeadingText)) issues.push('package-presets-label-missing');
      return {
        viewport,
        elements,
        issues,
        fixture: 'frame-package-preset-management',
        hierarchy: { presetHeadingText, sheetSummaryText, manageOpen: Boolean(manage?.open) }
      };
    });

    const expectedDpr = targetPercent / 100;
    const actualDpr = Number(layout.viewport.dpr);
    const dprOk = Math.abs(actualDpr - expectedDpr) <= 0.08;
    if (!dprOk) layout.issues.push(`dpr-mismatch:expected-${expectedDpr.toFixed(2)}-actual-${actualDpr.toFixed(2)}`);

    const primaryCapture = await captureWindowHandle(nativeHandleHex, screenshotPath, { timeoutMs: 45000, requireWgc: true });
    report.nativeCapture = primaryCapture;
    if (!primaryCapture.ok) throw new Error(`Rush ID Maker WGC capture failed at ${targetPercent}% (${primaryCapture.status}).`);

    // Preserve the accepted v0.12.86 Print readiness scaling contract as a secondary fixture.
    // v0.12.111 prepares a real printable job through the application's existing photo/package UI
    // before Step 4. Never overwrite Print-readiness DOM to manufacture a ready state: production
    // validation/preview logic must produce the visible Ready state without creating operator errors.
    const fixturePhotoPath = path.join(sandboxUserData, 'display-scaling-ready-fixture.png');
    fs.writeFileSync(fixturePhotoPath, Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAGUlEQVR4nGO88/AZAymAiSTVoxpGNQwpDQBCaALDtKVhMAAAAABJRU5ErkJggg==',
      'base64'
    ));
    const operatorErrorCountBefore = await page.locator('#diagnosticConsole .severity-ERROR').count();
    await page.locator('#file').setInputFiles(fixturePhotoPath);
    await page.waitForFunction(() => /^Loaded:/.test(document.getElementById('photoState')?.textContent || ''), null, { timeout: 10000 });
    // Loading a photo legitimately returns the workflow to the photo step. Restore the package
    // workspace before interacting with Step 3 controls; otherwise #quantity exists but is hidden.
    await page.evaluate(() => {
      if (typeof window.enterWorkflowStep !== 'function') {
        throw new Error('SCALING_SECONDARY_WORKFLOW_API_MISSING_AFTER_PHOTO_LOAD');
      }
      const entered = window.enterWorkflowStep(3, { allowLocked: true });
      if (!entered || document.body.dataset.workflowStep !== '3') {
        throw new Error('SCALING_SECONDARY_STEP3_REENTRY_FAILED_AFTER_PHOTO_LOAD');
      }
    });
    await page.locator('#quantity').waitFor({ state: 'visible', timeout: 10000 });
    await page.locator('#add').waitFor({ state: 'visible', timeout: 10000 });
    await page.locator('#quantity').fill('6');
    await page.locator('#add').click();
    await page.waitForFunction(() => {
      const total = Number(document.getElementById('total')?.textContent || 0);
      const sheets = Number(document.getElementById('sheets')?.textContent || 0);
      const button = document.getElementById('step3Continue');
      return total === 6 && sheets === 1 && button && !button.disabled;
    }, null, { timeout: 10000 });
    await page.locator('#step3Continue').click();
    await page.waitForFunction(() => {
      const step4 = document.querySelector('.workflowStep[data-step="4"]');
      const validation = document.getElementById('printValidation');
      const preview = document.getElementById('printPreviewImage');
      return document.body.dataset.workflowStep === '4' &&
        step4?.classList.contains('current') &&
        /Ready to print\s*·\s*1 sheet\(s\)\./i.test(validation?.textContent || '') &&
        preview && !preview.hidden && /^data:image\/png;base64,/.test(preview.getAttribute('src') || '');
    }, null, { timeout: 15000 });
    await page.evaluate(() => {
      if (typeof window.enterWorkflowStep !== 'function') {
        throw new Error('SCALING_SECONDARY_WORKFLOW_API_MISSING');
      }
      const entered = window.enterWorkflowStep(4, { allowLocked: true });
      if (!entered || document.body.dataset.workflowStep !== '4') {
        throw new Error('SCALING_SECONDARY_STEP4_ENTRY_FAILED');
      }
      const printStep = document.querySelector('.workflowStep[data-step="4"]');
      if (!printStep?.classList.contains('current')) {
        throw new Error('SCALING_SECONDARY_STEP4_PANEL_NOT_CURRENT');
      }
    });
    await page.evaluate(() => document.getElementById('printReadinessPanel')?.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(350);
    const readinessLayout = await page.evaluate(({ operatorErrorCountBefore }) => {
      const viewport = { width: window.innerWidth, height: window.innerHeight, dpr: window.devicePixelRatio };
      const elements = {};
      const issues = [];
      const printStep = document.querySelector('.workflowStep[data-step="4"]');
      if (document.body.dataset.workflowStep !== '4') issues.push('fixture-step4-body-state');
      if (!printStep?.classList.contains('current')) issues.push('fixture-step4-panel-not-current');
      const box = (el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
      };
      for (const id of ['printReadinessPanel','printReadyIcon','printSummary','printValidation']) {
        const el = document.getElementById(id);
        if (!el) { issues.push(`missing:${id}`); continue; }
        const rect = box(el);
        const style = getComputedStyle(el);
        const visible = style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
        elements[id] = { rect, visible, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight };
        if (!visible) issues.push(`not-visible:${id}`);
        if (rect.left < -2 || rect.right > viewport.width + 2) issues.push(`horizontal-clipping:${id}`);
        if (el.scrollWidth > el.clientWidth + 3) issues.push(`horizontal-overflow:${id}`);
      }
      const readiness = document.getElementById('printReadinessPanel');
      const header = readiness?.querySelector('.printStatusHeader');
      const body = readiness?.querySelector('.printStatusBody');
      const validation = document.getElementById('printValidation');
      if (readiness && header && body && validation) {
        const rr = box(readiness), hr = box(header), br = box(body);
        if (hr.right > rr.right + 2 || br.right > rr.right + 2) issues.push('readiness-child-outside-panel');
        if (hr.bottom > br.top + 2 && Math.abs(hr.left - br.left) < 4 && viewport.width <= 1280) issues.push('readiness-stacked-overlap');
        const validationStyle = getComputedStyle(validation);
        if (validation.classList.contains('ok') && validationStyle.backgroundColor !== 'rgba(0, 0, 0, 0)') issues.push('readiness-ready-background-not-transparent');
      }
      const validationText = String(document.getElementById('printValidation')?.textContent || '').trim();
      const summaryText = String(document.getElementById('printSummary')?.textContent || '').trim();
      const monitorBadge = String(document.getElementById('monitorCount')?.textContent || '').trim();
      const monitorTitle = String(document.getElementById('monitorStatusTitle')?.textContent || '').trim();
      const monitorMessage = String(document.getElementById('monitorStatusMessage')?.textContent || '').trim();
      const operatorErrorCountAfter = document.querySelectorAll('#diagnosticConsole .severity-ERROR').length;
      if (!/^Ready to print\s*·\s*1 sheet\(s\)\.$/i.test(validationText)) issues.push(`readiness-not-production-ready:${validationText || 'empty'}`);
      if (!/Final 4×6 raster ready for 6 photo\(s\) across 1 sheet\(s\)/i.test(summaryText)) issues.push(`print-summary-not-authoritative:${summaryText || 'empty'}`);
      if (monitorBadge !== 'Ready') issues.push(`operator-status-not-ready:${monitorBadge || 'empty'}`);
      if (/action needed|needs attention|encountered a problem/i.test(`${monitorBadge} ${monitorTitle} ${monitorMessage}`)) issues.push('operator-status-error-visible');
      if (operatorErrorCountAfter !== operatorErrorCountBefore) issues.push(`fixture-created-operator-error:before-${operatorErrorCountBefore}-after-${operatorErrorCountAfter}`);
      return {
        viewport, elements, issues, fixture: 'print-readiness-ready-state',
        readiness: { validationText, summaryText },
        operatorStatus: { monitorBadge, monitorTitle, monitorMessage, errorCountBefore: operatorErrorCountBefore, errorCountAfter: operatorErrorCountAfter }
      };
    }, { operatorErrorCountBefore });
    const readinessScreenshotPath = path.join(outputDir, `rush-id-maker-${targetPercent}-percent-print-readiness.jpg`);
    const readinessCapture = await captureWindowHandle(nativeHandleHex, readinessScreenshotPath, { timeoutMs: 45000, requireWgc: true });
    if (!readinessCapture.ok) throw new Error(`Rush ID Maker secondary WGC capture failed at ${targetPercent}% (${readinessCapture.status}).`);

    // v0.12.116: Settings/Admin density and operator hierarchy is a production UI change.
    // Capture the real Settings drawer at each native Windows scale and fail on missing hierarchy,
    // horizontal clipping/overflow, or inaccessible protected-setting summaries.
    const settingsOpen = page.locator('#settingsOpen');
    if (!(await settingsOpen.count())) throw new Error('SCALING_SETTINGS_OPENER_MISSING');
    await settingsOpen.click();
    await page.waitForSelector('#settingsDrawer:not([hidden])', { timeout: 5000 });
    await page.evaluate(() => {
      const privacy = document.querySelector('.privacyDetails');
      const backup = document.querySelector('.backupDetails');
      if (privacy) privacy.open = false;
      if (backup) backup.open = false;
      document.querySelector('.settingsDrawerCard')?.scrollTo({ top: 0, behavior: 'instant' });
    });
    await page.waitForTimeout(300);
    const settingsLayout = await page.evaluate(() => {
      const viewport = { width: window.innerWidth, height: window.innerHeight, dpr: window.devicePixelRatio };
      const issues = [];
      const elements = {};
      const box = (el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
      };
      const selectors = {
        settingsDrawer: '#settingsDrawer',
        settingsDrawerCard: '.settingsDrawerCard',
        settingsTitle: '#settingsTitle',
        settingsOperatorGuide: '.settingsOperatorGuide',
        settingsAdminSection: '.settingsAdminSection',
        adminStatus: '#adminStatus',
        adminSecurityMessage: '#adminSecurityMessage',
        privacyDetails: '.privacyDetails',
        backupDetails: '.backupDetails'
      };
      for (const [name, selector] of Object.entries(selectors)) {
        const el = document.querySelector(selector);
        if (!el) { issues.push(`missing:${name}`); continue; }
        const rect = box(el);
        const style = getComputedStyle(el);
        const visible = style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
        elements[name] = { rect, visible, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight };
        if (!visible) issues.push(`not-visible:${name}`);
        if (rect.left < -2 || rect.right > viewport.width + 2) issues.push(`horizontal-clipping:${name}`);
        if (el.scrollWidth > el.clientWidth + 3) issues.push(`horizontal-overflow:${name}`);
      }
      const drawer = document.getElementById('settingsDrawer');
      if (drawer?.hidden) issues.push('settings-drawer-hidden');
      const guideItems = document.querySelectorAll('.settingsOperatorGuide > div').length;
      if (guideItems !== 3) issues.push(`settings-guide-count:${guideItems}`);
      const requirementBadges = [...document.querySelectorAll('.settingsRequirement')].map((el) => String(el.textContent || '').trim());
      if (requirementBadges.length !== 2 || requirementBadges.some((text) => text !== 'Admin required')) issues.push('settings-admin-requirement-badges');
      const privacy = document.querySelector('.privacyDetails');
      const backup = document.querySelector('.backupDetails');
      if (privacy?.open) issues.push('privacy-default-expanded');
      if (backup?.open) issues.push('backup-default-expanded');
      const adminState = document.getElementById('adminStatus')?.dataset?.state || '';
      if (!['checking','unconfigured','locked','unlocked','lockedout'].includes(adminState)) issues.push(`admin-state-invalid:${adminState || 'empty'}`);
      return { viewport, elements, issues, fixture: 'settings-admin-operator-hierarchy', hierarchy: { guideItems, requirementBadges, adminState } };
    });
    await page.waitForTimeout(Math.max(900, Math.min(3500, report.operatorDwellMs)));
    const settingsScreenshotPath = path.join(outputDir, `rush-id-maker-${targetPercent}-percent-settings-admin.jpg`);
    const settingsCapture = await captureWindowHandle(nativeHandleHex, settingsScreenshotPath, { timeoutMs: 45000, requireWgc: true });
    if (!settingsCapture.ok) throw new Error(`Rush ID Maker Settings WGC capture failed at ${targetPercent}% (${settingsCapture.status}).`);

    // v0.12.117: History/Reprint is now a distinct returning-customer operator lane.
    // Capture the real Step 1 disclosure at each native Windows scale and fail on missing
    // workflow explanations, search controls, clipping, or horizontal overflow.
    const settingsClose = page.locator('#settingsClose');
    if (await settingsClose.count()) await settingsClose.click();
    await page.waitForFunction(() => document.getElementById('settingsDrawer')?.hidden === true, null, { timeout: 5000 });
    await page.evaluate(() => {
      if (typeof window.enterWorkflowStep !== 'function') throw new Error('SCALING_HISTORY_WORKFLOW_API_MISSING');
      const entered = window.enterWorkflowStep(1, { allowLocked: true });
      if (!entered || document.body.dataset.workflowStep !== '1') throw new Error('SCALING_HISTORY_STEP1_ENTRY_FAILED');
      const history = document.getElementById('customerHistory');
      if (!history) throw new Error('SCALING_HISTORY_PANEL_MISSING');
      history.open = true;
      history.scrollIntoView({ block: 'center' });
    });
    await page.waitForSelector('#customerHistory[open]', { timeout: 5000 });
    await page.waitForTimeout(300);
    const historyLayout = await page.evaluate(() => {
      const viewport = { width: window.innerWidth, height: window.innerHeight, dpr: window.devicePixelRatio };
      const issues = [];
      const elements = {};
      const box = (el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
      };
      const selectors = {
        customerHistory: '#customerHistory',
        historySummary: '#customerHistory > summary',
        historyWorkflowGuide: '.historyWorkflowGuide',
        historySearchHeader: '.historySearchHeader',
        historySearch: '#historySearch',
        historyRefresh: '#historyRefresh',
        historyResults: '#historyResults'
      };
      for (const [name, selector] of Object.entries(selectors)) {
        const el = document.querySelector(selector);
        if (!el) { issues.push(`missing:${name}`); continue; }
        const rect = box(el);
        const style = getComputedStyle(el);
        const visible = style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
        elements[name] = { rect, visible, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight };
        if (!visible) issues.push(`not-visible:${name}`);
        if (rect.left < -2 || rect.right > viewport.width + 2) issues.push(`horizontal-clipping:${name}`);
        if (el.scrollWidth > el.clientWidth + 3) issues.push(`horizontal-overflow:${name}`);
      }
      const history = document.getElementById('customerHistory');
      if (!history?.open) issues.push('history-panel-not-expanded');
      if (document.body.dataset.workflowStep !== '1') issues.push('history-fixture-not-step1');
      const guideItems = [...document.querySelectorAll('.historyWorkflowGuide > div')];
      if (guideItems.length !== 2) issues.push(`history-guide-count:${guideItems.length}`);
      const guideText = guideItems.map((el) => String(el.textContent || '').replace(/\s+/g, ' ').trim());
      if (!guideText.some((text) => /Use Customer/i.test(text) && /new photo/i.test(text))) issues.push('history-use-customer-guide-missing');
      if (!guideText.some((text) => /Reprint/i.test(text) && /Step 3/i.test(text))) issues.push('history-reprint-guide-missing');
      const actionBadges = [...document.querySelectorAll('.historyActionBadge')].map((el) => String(el.textContent || '').trim());
      if (actionBadges.length !== 2 || !actionBadges.includes('NEW JOB') || !actionBadges.includes('REPRINT')) issues.push('history-action-badges');
      const summaryHint = String(document.querySelector('.historySummaryHint')?.textContent || '').replace(/\s+/g, ' ').trim();
      if (!/LOCAL.*RESTORE\s*\/\s*REPRINT/i.test(summaryHint)) issues.push(`history-summary-hint:${summaryHint || 'empty'}`);
      return { viewport, elements, issues, fixture: 'history-reprint-operator-separation', hierarchy: { guideItems: guideItems.length, guideText, actionBadges, summaryHint } };
    });
    await page.waitForTimeout(Math.max(900, Math.min(3500, report.operatorDwellMs)));
    const historyScreenshotPath = path.join(outputDir, `rush-id-maker-${targetPercent}-percent-history-reprint.jpg`);
    const historyCapture = await captureWindowHandle(nativeHandleHex, historyScreenshotPath, { timeoutMs: 45000, requireWgc: true });
    if (!historyCapture.ok) throw new Error(`Rush ID Maker History/Reprint WGC capture failed at ${targetPercent}% (${historyCapture.status}).`);

    // v0.12.120: App Status is a support surface, not a duplicate job-progress rail.
    // Verify the monitor opens compactly, keeps Recent activity collapsed by default,
    // and exposes the support context without clipping or horizontal overflow.
    await page.evaluate(() => {
      const history = document.getElementById('customerHistory');
      if (history) history.open = false;
      const body = document.getElementById('monitorBody');
      if (!body) throw new Error('SCALING_OPERATOR_STATUS_BODY_MISSING');
      if (body.hidden) document.getElementById('toggleDiagnostics')?.click();
      const activity = document.getElementById('operatorActivityDetails');
      if (activity) activity.open = false;
    });
    await page.waitForSelector('#monitorBody:not([hidden])', { timeout: 5000 });
    await page.waitForTimeout(300);
    const operatorStatusLayout = await page.evaluate(() => {
      const viewport = { width: window.innerWidth, height: window.innerHeight, dpr: window.devicePixelRatio };
      const issues = [];
      const elements = {};
      const box = (el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
      };
      const selectors = {
        diagnosticMonitor: '#diagnosticMonitor',
        monitorHead: '#diagnosticMonitor .monitorHead',
        monitorScopeNote: '#diagnosticMonitor .monitorScopeNote',
        operatorStatusGrid: '#diagnosticMonitor .operatorStatusGrid',
        operatorActivityDetails: '#operatorActivityDetails',
        diagnosticActions: '#diagnosticMonitor .diagnosticActions'
      };
      for (const [name, selector] of Object.entries(selectors)) {
        const el = document.querySelector(selector);
        if (!el) { issues.push(`missing:${name}`); continue; }
        const rect = box(el);
        const style = getComputedStyle(el);
        const visible = style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
        elements[name] = { rect, visible, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight };
        if (!visible) issues.push(`not-visible:${name}`);
        if (rect.left < -2 || rect.right > viewport.width + 2) issues.push(`horizontal-clipping:${name}`);
        if (el.scrollWidth > el.clientWidth + 3) issues.push(`horizontal-overflow:${name}`);
      }
      const body = document.getElementById('monitorBody');
      const activity = document.getElementById('operatorActivityDetails');
      const scopeText = String(document.querySelector('.monitorScopeNote')?.textContent || '').replace(/\s+/g, ' ').trim();
      const activityText = String(activity?.querySelector('summary')?.textContent || '').replace(/\s+/g, ' ').trim();
      if (body?.hidden) issues.push('operator-status-body-hidden');
      if (activity?.open) issues.push('operator-activity-default-expanded');
      if (!/Job progress stays in the right-side workflow panel/i.test(scopeText)) issues.push('operator-status-scope-note-missing');
      if (!/Recent activity/i.test(activityText) || !/Support context only/i.test(activityText)) issues.push('operator-activity-support-label-missing');
      if (document.body.classList.contains('monitorCollapsed')) issues.push('operator-status-body-still-collapsed');
      if (document.body.classList.contains('monitorActivityExpanded')) issues.push('operator-activity-expanded-class-set-by-default');
      const documentOverflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 3;
      if (documentOverflow) issues.push('document-horizontal-overflow');
      return { viewport, elements, issues, fixture: 'operator-status-consolidation', hierarchy: { scopeText, activityText, activityOpen: Boolean(activity?.open) } };
    });
    await page.waitForTimeout(Math.max(900, Math.min(3500, report.operatorDwellMs)));
    const operatorStatusScreenshotPath = path.join(outputDir, `rush-id-maker-${targetPercent}-percent-operator-status.jpg`);
    const operatorStatusCapture = await captureWindowHandle(nativeHandleHex, operatorStatusScreenshotPath, { timeoutMs: 45000, requireWgc: true });
    if (!operatorStatusCapture.ok) throw new Error(`Rush ID Maker Operator Status WGC capture failed at ${targetPercent}% (${operatorStatusCapture.status}).`);

    // v0.13.0: Advanced AI Phase 1 introduces an advisory-only Photo Quality Inspector.
    // Re-enter Step 2 with the already loaded fixture photo and verify the inspector is visible,
    // locally populated, explicitly advisory-only, and free from horizontal clipping/overflow.
    await page.evaluate(() => {
      if (typeof window.enterWorkflowStep !== 'function') throw new Error('SCALING_AI_QUALITY_WORKFLOW_API_MISSING');
      const entered = window.enterWorkflowStep(2, { allowLocked: true });
      if (!entered || document.body.dataset.workflowStep !== '2') throw new Error('SCALING_AI_QUALITY_STEP2_ENTRY_FAILED');
      const panel = document.getElementById('aiQualityInspector');
      if (!panel) throw new Error('SCALING_AI_QUALITY_PANEL_MISSING');
      panel.scrollIntoView({ block: 'center' });
    });
    await page.waitForSelector('#aiQualityInspector', { timeout: 5000 });
    await page.waitForTimeout(300);
    const aiQualityLayout = await page.evaluate(() => {
      const viewport = { width: window.innerWidth, height: window.innerHeight, dpr: window.devicePixelRatio };
      const issues = [];
      const elements = {};
      const box = (el) => { const r = el.getBoundingClientRect(); return { left:r.left, top:r.top, right:r.right, bottom:r.bottom, width:r.width, height:r.height }; };
      const selectors = {
        panel: '#aiQualityInspector',
        badge: '#aiQualityBadge',
        summary: '#aiQualitySummary',
        checks: '#aiQualityChecks',
        details: '#aiQualityDetails'
      };
      for (const [name, selector] of Object.entries(selectors)) {
        const el = document.querySelector(selector);
        if (!el) { issues.push(`missing:${name}`); continue; }
        const rect = box(el); const style = getComputedStyle(el);
        const visible = style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
        elements[name] = { rect, visible, scrollWidth:el.scrollWidth, clientWidth:el.clientWidth, scrollHeight:el.scrollHeight, clientHeight:el.clientHeight };
        if (!visible) issues.push(`not-visible:${name}`);
        if (rect.left < -2 || rect.right > viewport.width + 2) issues.push(`horizontal-clipping:${name}`);
        if (el.scrollWidth > el.clientWidth + 3) issues.push(`horizontal-overflow:${name}`);
      }
      const panel = document.getElementById('aiQualityInspector');
      const status = String(panel?.dataset?.status || '');
      const badgeText = String(document.getElementById('aiQualityBadge')?.textContent || '').trim();
      const scopeText = String(document.querySelector('#aiQualityInspector .aiQualityInspectorHead span')?.textContent || '').replace(/\s+/g,' ').trim();
      const checkCount = document.querySelectorAll('#aiQualityChecks > span').length;
      const detailsOpen = Boolean(document.getElementById('aiQualityDetails')?.open);
      if (document.body.dataset.workflowStep !== '2') issues.push('ai-quality-fixture-not-step2');
      if (!['READY','REVIEW','ANALYZING'].includes(status)) issues.push(`ai-quality-status:${status || 'empty'}`);
      if (/WAITING/i.test(badgeText)) issues.push('ai-quality-still-waiting');
      if (!/Local advisory analysis only/i.test(scopeText) || !/never changes the photo automatically/i.test(scopeText)) issues.push('ai-quality-advisory-scope-missing');
      if (checkCount < 6) issues.push(`ai-quality-check-count:${checkCount}`);
      if (detailsOpen) issues.push('ai-quality-details-default-expanded');
      if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 3) issues.push('document-horizontal-overflow');
      return { viewport, elements, issues, fixture:'ai-photo-quality-inspector', hierarchy:{ status, badgeText, scopeText, checkCount, detailsOpen } };
    });
    await page.waitForTimeout(Math.max(900, Math.min(3500, report.operatorDwellMs)));
    const aiQualityScreenshotPath = path.join(outputDir, `rush-id-maker-${targetPercent}-percent-ai-quality.jpg`);
    const aiQualityCapture = await captureWindowHandle(nativeHandleHex, aiQualityScreenshotPath, { timeoutMs: 45000, requireWgc: true });
    if (!aiQualityCapture.ok) throw new Error(`Rush ID Maker AI Quality WGC capture failed at ${targetPercent}% (${aiQualityCapture.status}).`);

    report.dpr = { expected: expectedDpr, actual: actualDpr, status: dprOk ? 'PASS' : 'FAIL' };
    report.layout = layout;
    report.screenshot = { path: rel(screenshotPath, sessionDir), sha256: sha256(screenshotPath), reviewStatus: 'REQUIRED', captureMode: primaryCapture.captureMode };
    report.secondaryEvidence = {
      fixture: 'print-readiness-ready-state',
      layout: readinessLayout,
      screenshot: { path: rel(readinessScreenshotPath, sessionDir), sha256: sha256(readinessScreenshotPath), reviewStatus: 'REQUIRED', captureMode: readinessCapture.captureMode }
    };
    report.tertiaryEvidence = {
      fixture: 'settings-admin-operator-hierarchy',
      layout: settingsLayout,
      screenshot: { path: rel(settingsScreenshotPath, sessionDir), sha256: sha256(settingsScreenshotPath), reviewStatus: 'REQUIRED', captureMode: settingsCapture.captureMode }
    };
    report.quaternaryEvidence = {
      fixture: 'history-reprint-operator-separation',
      layout: historyLayout,
      screenshot: { path: rel(historyScreenshotPath, sessionDir), sha256: sha256(historyScreenshotPath), reviewStatus: 'REQUIRED', captureMode: historyCapture.captureMode }
    };
    report.quinaryEvidence = {
      fixture: 'operator-status-consolidation',
      layout: operatorStatusLayout,
      screenshot: { path: rel(operatorStatusScreenshotPath, sessionDir), sha256: sha256(operatorStatusScreenshotPath), reviewStatus: 'REQUIRED', captureMode: operatorStatusCapture.captureMode }
    };
    report.senaryEvidence = {
      fixture: 'ai-photo-quality-inspector',
      layout: aiQualityLayout,
      screenshot: { path: rel(aiQualityScreenshotPath, sessionDir), sha256: sha256(aiQualityScreenshotPath), reviewStatus: 'REQUIRED', captureMode: aiQualityCapture.captureMode }
    };
    report.status = layout.issues.length === 0 && readinessLayout.issues.length === 0 && settingsLayout.issues.length === 0 && historyLayout.issues.length === 0 && operatorStatusLayout.issues.length === 0 && aiQualityLayout.issues.length === 0 && report.windowAutomation?.ok && report.nativeCapture?.ok ? 'PASS' : 'FAIL';
  } catch (error) {
    report.status = 'FAIL';
    report.error = error.message || String(error);
  } finally {
    try { if (electronApp) await electronApp.close(); } catch {}
    try { fs.rmSync(sandboxUserData, { recursive: true, force: true }); } catch {}
    report.cleanup = { status: fs.existsSync(sandboxUserData) ? 'FAIL' : 'PASS' };
    if (report.cleanup.status !== 'PASS' && report.status === 'PASS') report.status = 'FAIL';
    report.finishedAt = now();
    writeJson(reportPath, report);
  }

  process.stdout.write(`${JSON.stringify({ status: report.status, targetPercent, reportPath, issues: report.layout?.issues || [], dpr: report.dpr })}\n`);
  if (report.status === 'FAIL') process.exitCode = 1;
}

main().catch(error => {
  process.stderr.write(`${error.stack || error.message || String(error)}\n`);
  process.exitCode = 1;
});

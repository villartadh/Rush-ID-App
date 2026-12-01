const fs = require('fs');
const path = require('path');
const { writeJsonAtomic } = require('./utils');

function phaseStatus(report, name) {
  return report.phases?.find((item) => item.name === name)?.status || 'NOT RUN';
}

function visualReviewRecord(sessionDir) {
  const file = path.join(sessionDir, 'visual-review.json');
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

function buildAiPhotoUatAcceptanceChecks(report, sessionDir) {
  const uatStatus = phaseStatus(report, 'AI_PHOTO_UAT');
  const uat = report.automation?.artifacts?.aiPhotoUat || null;
  const sevenCasesPassed = uatStatus === 'PASS' && uat?.status === 'PASS' && Number(uat?.uniqueCaseCount) === 7 && Number(uat?.runCount) === 8 && uat?.originalStable === true && Number(uat?.yuNetRunCount) === 8;
  const capturedVisuals = Boolean(report.automation?.artifacts?.screenshots?.length || report.automation?.artifacts?.trace?.path);
  const visualReview = visualReviewRecord(sessionDir);
  const visualApproved = capturedVisuals && visualReview?.status === 'APPROVED_FOR_SUPPORT_ARCHIVE';
  return [
    {
      id: 'AI_PHOTO_UAT',
      label: 'Seven-photo Step 2/YuNet AI UAT',
      status: sevenCasesPassed ? 'COMPLETED' : 'PENDING',
      requiredForAcceptance: true,
      detail: sevenCasesPassed
        ? `All seven representative photo cases passed automatically with ${uat.runCount || 0} total run(s).`
        : `Run the focused v${report.release} seven-photo AI UAT on the Windows reference machine and require all seven unique cases to pass.`
    },
    {
      id: 'VISUAL_REVIEW',
      label: 'Captured AI UAT visual review',
      status: visualApproved ? 'COMPLETED' : (capturedVisuals ? 'PENDING' : 'BLOCKED_BY_WINDOWS_AUTOMATION'),
      requiredForAcceptance: true,
      detail: visualApproved
        ? `Operator reviewed ${visualReview.visualFileCount || 0} captured UAT visual file(s) and approved them for the support archive.`
        : (capturedVisuals ? 'Open the evidence folder and review the seven UAT screenshots/trace, then mark visuals reviewed.' : 'Visual review becomes available after the focused Windows AI UAT captures evidence.')
    },
    { id: 'STANDARD_ONE_CLICK', label: 'Standard One-Click regression/PDF gate', status: 'NOT_APPLICABLE', requiredForAcceptance: false, detail: 'This focused session validates only the representative AI photo suite; standard release acceptance remains a separate gate.' },
    { id: 'OS_SCALING', label: 'Windows OS scaling', status: 'NOT_APPLICABLE', requiredForAcceptance: false, detail: 'Display-scaling acceptance remains a separate release-level gate.' },
    { id: 'PHYSICAL_PRINT', label: 'Physical Epson output', status: 'NOT_APPLICABLE', requiredForAcceptance: false, detail: 'The focused AI UAT does not change or exercise print output.' }
  ];
}

function buildAcceptanceChecks(report, sessionDir) {
  if (report?.mode === 'AI_PHOTO_UAT') return buildAiPhotoUatAcceptanceChecks(report, sessionDir);
  const uiStatus = phaseStatus(report, 'UI_AUTOMATION');
  const pdfStatus = phaseStatus(report, 'PDF_PRINT');
  const windowsRunComplete = uiStatus === 'PASS' && pdfStatus === 'PASS';
  const capturedVisuals = Boolean(report.automation?.artifacts?.screenshots?.length || report.automation?.artifacts?.trace?.path);
  const visualReview = visualReviewRecord(sessionDir);
  const visualApproved = capturedVisuals && visualReview?.status === 'APPROVED_FOR_SUPPORT_ARCHIVE';
  const visibleLayoutChanged = ['0.12.81','0.12.82','0.12.83','0.12.84','0.12.86'].includes(String(report.release));
  const planPath = path.join(__dirname, '..', 'automation', `plan-v${report.release}.json`);
  let planPendingHuman = [];
  if (fs.existsSync(planPath)) {
    try {
      const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
      planPendingHuman = Array.isArray(plan.pendingHuman) ? plan.pendingHuman : [];
    } catch {
      planPendingHuman = [];
    }
  }
  const requiredPhysicalPrint = planPendingHuman.find((item) =>
    /physical Epson.*before promotion|required targeted physical Epson|targeted physical Epson regression/i.test(String(item))
  );

  const checks = [
    {
      id: 'WINDOWS_AUTOMATION',
      label: 'Windows one-click UI + PDF gate',
      status: windowsRunComplete ? 'COMPLETED' : 'PENDING',
      requiredForAcceptance: true,
      detail: windowsRunComplete
        ? `UI_AUTOMATION=${uiStatus} and PDF_PRINT=${pdfStatus} on the Windows reference session.`
        : `Run the v${report.release} One-Click Automatic Test Gate on the Windows reference machine and require UI_AUTOMATION=PASS plus PDF_PRINT=PASS.`
    },
    {
      id: 'VISUAL_REVIEW',
      label: 'Captured visual privacy review',
      status: visualApproved ? 'COMPLETED' : (capturedVisuals ? 'PENDING' : 'BLOCKED_BY_WINDOWS_AUTOMATION'),
      requiredForAcceptance: true,
      detail: visualApproved
        ? `Operator reviewed ${visualReview.visualFileCount || 0} captured visual file(s) and approved them for the support archive.`
        : (capturedVisuals
          ? 'Open the evidence folder and review screenshots/Playwright trace for private pixels, then mark visuals reviewed.'
          : 'Visual review becomes available after the Windows Automatic Test Gate captures screenshots/trace.')
    },
    {
      id: 'OS_SCALING',
      label: 'Windows OS scaling for changed visible UI',
      status: visibleLayoutChanged ? 'PENDING' : 'NOT_APPLICABLE',
      requiredForAcceptance: visibleLayoutChanged,
      detail: visibleLayoutChanged
        ? `Because v${report.release} carries changed operator-facing status surfaces, run the LDC Display Scaling Test All & Restore gate at real Windows 100%, 125%, and 150% scaling and review the captured App Status + LDC evidence.`
        : 'No visible layout change in this release requires a new OS-scaling cell.'
    },
    {
      id: 'NATIVE_DIALOGS',
      label: 'Native Windows dialogs',
      status: 'NOT_APPLICABLE',
      requiredForAcceptance: false,
      detail: `v${report.release} does not change native file/folder/printer dialog behavior.`
    },
    {
      id: 'PHYSICAL_PRINT',
      label: requiredPhysicalPrint ? 'Targeted physical Epson output' : 'Physical Epson + USB-camera hardware gate',
      status: requiredPhysicalPrint ? 'PENDING' : 'DEFERRED',
      requiredForAcceptance: Boolean(requiredPhysicalPrint),
      detail: requiredPhysicalPrint
        ? requiredPhysicalPrint
        : 'Reserved for a future higher-level hardware validation gate when device-sensitive print behavior changes; Print-to-PDF PASS is not physical-output PASS.'
    }
  ];

  return checks;
}

function deriveOverallStatus(report, checks) {
  const phaseStatuses = (report.phases || []).map((item) => item.status);
  if (phaseStatuses.includes('CANCELED')) return 'CANCELED';
  if (phaseStatuses.includes('FAIL')) return 'FAIL';
  if (phaseStatuses.includes('BLOCKED')) return 'BLOCKED';
  const pending = checks.some((item) => item.requiredForAcceptance && ['PENDING', 'BLOCKED_BY_WINDOWS_AUTOMATION'].includes(item.status));
  return pending ? 'PENDING HUMAN' : 'READY FOR ACCEPTANCE';
}

function reconcileReport(report, sessionDir) {
  const checks = buildAcceptanceChecks(report, sessionDir);
  report.acceptanceChecks = checks;
  report.pendingHuman = checks
    .filter((item) => item.requiredForAcceptance && ['PENDING', 'BLOCKED_BY_WINDOWS_AUTOMATION'].includes(item.status))
    .map((item) => item.detail);
  report.acceptanceSummary = {
    completed: checks.filter((item) => item.status === 'COMPLETED').length,
    pending: checks.filter((item) => item.status === 'PENDING').length,
    blocked: checks.filter((item) => item.status === 'BLOCKED_BY_WINDOWS_AUTOMATION').length,
    deferred: checks.filter((item) => item.status === 'DEFERRED').length,
    notApplicable: checks.filter((item) => item.status === 'NOT_APPLICABLE').length
  };
  report.overallStatus = deriveOverallStatus(report, checks);
  report.reconciledAt = new Date().toISOString();
  return report;
}

function writeMarkdownReport(sessionDir, report) {
  const lines = [
    `# Rush ID Maker v${report.release} — ${report.mode === 'AI_PHOTO_UAT' ? 'Seven-Photo AI UAT Gate' : 'LDC Automatic Test Gate'}`,
    '',
    `Session: \`${report.sessionId}\``,
    `Overall: **${report.overallStatus}**`,
    '',
    '| Phase | Status | Detail |',
    '| --- | --- | --- |',
    ...(report.phases || []).map((p) => `| ${p.name} | ${p.status} | ${(p.detail || '').replace(/\|/g, '\\|')} |`),
    '',
    '## Acceptance checks',
    '',
    '| Check | Status | Required now | Detail |',
    '| --- | --- | --- | --- |',
    ...(report.acceptanceChecks || []).map((item) => `| ${item.label} | ${item.status} | ${item.requiredForAcceptance ? 'Yes' : 'No'} | ${(item.detail || '').replace(/\|/g, '\\|')} |`),
    '',
    '## Remaining operator checks',
    ...(report.pendingHuman?.length ? report.pendingHuman.map((item) => `- ${item}`) : ['- None. Automated/native evidence is reconciled; the exact candidate is ready for the release owner’s acceptance decision.']),
    '',
    '## Protected production source',
    `- Baseline: v${report.protectedSource.baseline}`,
    `- Status: ${report.protectedSource.status}`,
    `- Baseline files unchanged: ${report.protectedSource.unchangedFileCount}`,
    `- Authorized scoped changes: ${report.protectedSource.authorizedChangeCount}`,
    `- Current src files: ${report.protectedSource.actualFileCount}`,
    `- Failures: ${report.protectedSource.failureCount}`,
    ''
  ];
  fs.writeFileSync(path.join(sessionDir, 'gate-report.md'), `${lines.join('\n')}\n`, 'utf8');
}

function reconcileStoredReport(sessionDir) {
  const gatePath = path.join(sessionDir, 'gate-report.json');
  if (!fs.existsSync(gatePath)) throw new Error('gate-report.json is missing.');
  const report = JSON.parse(fs.readFileSync(gatePath, 'utf8'));
  // Historical pre-v0.12.81 support fixtures can contain only an overallStatus.
  // Keep those immutable legacy records exportable; dynamic acceptance reconciliation
  // applies to the structured gate schema introduced for current releases.
  if (!Number.isInteger(report.schemaVersion) || report.schemaVersion < 4 || !Array.isArray(report.phases)) return report;
  reconcileReport(report, sessionDir);
  writeJsonAtomic(gatePath, report);
  writeMarkdownReport(sessionDir, report);

  // Keep the settled session manifest aligned with the reconciled gate status.
  // This prevents a support archive from carrying a stale PENDING HUMAN state
  // after the operator has already completed visual review or another required cell.
  const manifestPath = path.join(sessionDir, 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (manifest.status !== 'ACTIVE') {
      manifest.status = report.overallStatus;
      manifest.acceptanceSummary = report.acceptanceSummary;
      manifest.reconciledAt = report.reconciledAt;
      manifest.sources = manifest.sources || {};
      manifest.sources.gateReport = { status: 'captured', file: 'gate-report.json', overallStatus: report.overallStatus };
      writeJsonAtomic(manifestPath, manifest);
    }
  }

  return report;
}

module.exports = {
  buildAcceptanceChecks,
  deriveOverallStatus,
  reconcileReport,
  writeMarkdownReport,
  reconcileStoredReport
};

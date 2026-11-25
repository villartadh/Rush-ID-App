const assert=require('assert');const fs=require('fs');const path=require('path');
const R=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(R,'tools/ldc/automation/display-scale-smoke-runner.js'),'utf8');
const marker='// Preserve the accepted v0.12.86 Print readiness scaling contract as a secondary fixture.';
const secondary=source.split(marker)[1]||'';
for(const token of [
  "display-scaling-ready-fixture.png",
  "page.locator('#file').setInputFiles(fixturePhotoPath)",
  "page.locator('#quantity').fill('6')",
  "page.locator('#add').click()",
  "page.locator('#step3Continue').click()",
  "window.enterWorkflowStep(4, { allowLocked: true })",
  "#diagnosticConsole .severity-ERROR",
  "operatorErrorCountBefore",
  "operatorErrorCountAfter",
  "fixture-created-operator-error",
  "operator-status-not-ready",
  "readiness-not-production-ready",
  "print-summary-not-authoritative"
]) assert(secondary.includes(token),`secondary fixture missing ${token}`);
assert(!secondary.includes("summary.textContent = 'Final 4×6 raster ready. Verify the preview, then print.'"));
assert(!secondary.includes("validation.className = 'printValidation ok'"));
assert(!secondary.includes("icon.dataset.state = 'ready'"));
assert(/Ready to print\\s\*·\\s\*1 sheet/.test(secondary),'secondary fixture must validate production-generated ready text');
console.log('PASS SCALE-111-001: Step 4 scaling fixture prepares a real printable job, forbids DOM-forced readiness, and fails on new operator ERROR diagnostics.');

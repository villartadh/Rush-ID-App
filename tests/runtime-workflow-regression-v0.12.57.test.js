const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { RuntimeWorkflowHarness } = require('./support/runtime-workflow-harness-v0.12.57.js');

const root = path.join(__dirname, '..');
const scenarios = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'runtime-workflow-scenarios-v0.12.57.json'), 'utf8'));
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const pkg = require(path.join(root, 'package.json'));

assert(/^0\.12\.(5[7-9]|[6-9]\d|\d{3,})$/.test(pkg.version), 'v0.12.57+ runtime harness release expected');

const summaries = [];
for (const scenario of scenarios) {
  const h = new RuntimeWorkflowHarness();
  h.loadPhoto({ jobId: `JOB-${scenario.id}`, width: 1263, height: 1245, customer: { name: 'Runtime Fixture' } });
  h.completePhoto();
  assert.strictEqual(h.status(2), 'current', `${scenario.id}: Review must be current after Photo`);
  h.completeReview({ processed: true });
  assert.strictEqual(h.status(3), 'current', `${scenario.id}: Package must be current after Review`);
  h.configurePackage(scenario);
  assert.strictEqual(h.layout.totalPhotos, scenario.expectedPhotos, `${scenario.id}: total photo count`);
  assert.strictEqual(h.layout.sheets.length, scenario.expectedSheets, `${scenario.id}: sheet count`);
  assert.strictEqual(h.layout.impossible.length, 0, `${scenario.id}: no impossible placements expected`);
  h.completePackage();
  assert.strictEqual(h.status(4), 'current', `${scenario.id}: Print must be current after Package`);
  const validation = h.buildPrintJob();
  assert.strictEqual(validation.pages.length, scenario.expectedSheets, `${scenario.id}: print page count must equal sheet count`);
  assert.strictEqual(validation.profile.dpi, 300, `${scenario.id}: print DPI must remain 300`);
  h.completePrint();
  assert.strictEqual(h.status(4), 'complete', `${scenario.id}: Print must complete`);
  summaries.push({ id: scenario.id, photos: h.layout.totalPhotos, sheets: h.layout.sheets.length, pages: validation.pages.length });
}

// Reprint regression: hydrate the accepted six-up job, block direct Print, review in Step 3,
// then regenerate exactly the same sheet/page count and complete printing.
const original = new RuntimeWorkflowHarness();
original.loadPhoto({ jobId: 'JOB-REPRINT-RUNTIME', width: 1263, height: 1245, customer: { name: 'Reprint Fixture' } });
original.completePhoto().completeReview({ processed: true });
original.configurePackage(scenarios[0]).completePackage();
original.buildPrintJob();
const saved = original.historySnapshot();

const reprint = RuntimeWorkflowHarness.fromReprint(saved);
assert.strictEqual(reprint.workflow.currentStep, 3, 'reprint must hydrate into Step 3');
assert.deepStrictEqual([...reprint.workflow.completed], [1, 2], 'reprint must restore only Photo + Review as completed before framing review');
assert.strictEqual(reprint.reprintReviewPending, true, 'reprint framing review must be pending');
assert.strictEqual(reprint.enterStep(4), false, 'direct Step 4 entry must be blocked while reprint review is pending');
assert.strictEqual(reprint.workflow.currentStep, 3, 'blocked reprint must remain in Step 3');
reprint.completePackage();
assert.strictEqual(reprint.reprintReviewPending, false, 'completing Step 3 must clear the reprint review gate');
assert.strictEqual(reprint.workflow.currentStep, 4, 'reprint must advance to Step 4 after review');
const reprintValidation = reprint.buildPrintJob();
assert.strictEqual(reprintValidation.pages.length, original.layout.sheets.length, 'reprint page count must match original sheet count');
reprint.completePrint();
assert.strictEqual(reprint.status(4), 'complete', 'reprint Print step must complete');

// Dependency regression: changing package state after print readiness invalidates Package + Print.
const invalidation = new RuntimeWorkflowHarness();
invalidation.loadPhoto({ jobId: 'JOB-INVALIDATE-RUNTIME' }).completePhoto().completeReview();
invalidation.configurePackage(scenarios[0]).completePackage();
invalidation.buildPrintJob().ok;
invalidation.completePrint();
invalidation.invalidatePackage();
assert.strictEqual(invalidation.workflow.currentStep, 3, 'package mutation must return current step to 3');
assert.strictEqual(invalidation.workflow.completed.has(3), false, 'package mutation must invalidate Step 3 completion');
assert.strictEqual(invalidation.workflow.completed.has(4), false, 'package mutation must invalidate Step 4 completion');

// Production renderer anchors: the harness must protect the exact operator contracts that the live renderer uses.
assert.match(renderer, /if \(n === 4 && state\.reprintReviewPending\)/, 'renderer must block direct Step 4 reprint entry');
assert.match(renderer, /state\.reprintReviewPending = true;[\s\S]{0,500}workflow\.completed=new Set\(\[1,2\]\);[\s\S]{0,250}workflow\.current=3;/, 'renderer must hydrate Reprint to Step 3');
assert.match(renderer, /enterWorkflowStep\(3, \{ allowLocked: true \}\)/, 'renderer must explicitly route restored Reprint to Step 3');
assert.match(renderer, /const dpi = 300;[\s\S]{0,120}width: 6 \* dpi, height: 4 \* dpi/, 'renderer must retain fixed 4x6 300-DPI raster math');
assert.match(renderer, /Step 4 package preview ready[\s\S]{0,220}width: canvas\.width, height: canvas\.height, dpi/, 'renderer must emit Step 4 preview dimensions/DPI telemetry');
assert.match(renderer, /Print job submitted[\s\S]{0,260}sheets:/, 'renderer must log submitted sheet count');

console.log('PASS: v0.12.57 runtime workflow regression harness');
for (const summary of summaries) {
  console.log(`  ${summary.id}: ${summary.photos} photos -> ${summary.sheets} sheet(s) -> ${summary.pages} print page(s)`);
}
console.log(`  reprint: Step 3 review gate -> ${reprintValidation.pages.length} print page(s) -> complete`);
console.log('  invalidation: package mutation clears Step 3/4 completion');

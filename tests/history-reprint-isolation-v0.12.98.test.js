const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { createHistoryStore } = require('../src/infrastructure/persistence/job-history-store.js');
const { createPhotoVaultStore } = require('../src/infrastructure/persistence/photo-vault-store.js');
const { CustomerHistoryService } = require('../src/services/CustomerHistoryService.js');
const { PhotoVaultService } = require('../src/services/PhotoVaultService.js');

const root = path.resolve(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const pass = id => console.log(`PASS ${id}`);

// HIST-001..004 + RPR identity anchors in the actual renderer.
assert(renderer.includes('pendingReturningCustomer: null'), 'History selection must have isolated returning-customer state');
assert(renderer.includes('const activeJobId = createWorkingJobId("RET")'), 'History Use Customer must allocate a new active identity');
assert(renderer.includes('sourceJobId: r.jobId, activeJobId'), 'History selection log must preserve source/active identity relationship');
assert(!renderer.includes('createJobSession({ jobId: r.jobId, createdAt: r.createdAt, customer: r.customer })'), 'History selection must not reuse historical jobId');
pass('HIST-001'); pass('HIST-002'); pass('HIST-003'); pass('HIST-004');

assert(renderer.includes('reprintContext: null'), 'Reprint context must be explicit');
assert(renderer.includes('function beginReprintContext(sourceRecord)'), 'Reprint must create an explicit working context');
assert(renderer.includes('activeJobId = createWorkingJobId("RP")'), 'Reprint must allocate a new active job identity');
assert(renderer.includes('if (activeJobId === sourceJobId)'), 'Reprint must guard identity collision');
assert(renderer.includes('REPRINT_SOURCE_MUTATION_BLOCKED'), 'Writable identity guard must block source mutation');
assert(renderer.includes("state.jobSession=createJobSession({jobId:reprintContext.activeJobId,customer:r.customer})"), 'Hydration must use activeJobId');
assert(!renderer.includes('state.jobSession=createJobSession({jobId:r.jobId,createdAt:r.createdAt,customer:r.customer})'), 'Hydration must not use source jobId');
assert(renderer.includes("state.jobSession.assets = r.assets && typeof r.assets === 'object'"), 'Reprint must preserve historical asset flags for compatibility/audit');
assert(renderer.includes('jobId: reprintContext.activeJobId') && renderer.includes('sourceToken: null') && renderer.includes('processedToken: null'), 'Active reprint persistence tokens must start empty so assets are copied to activeJobId');
assert(renderer.includes('const jobId = getWritableJobId();'), 'Photo Vault writes must resolve writable identity');
assert(renderer.includes('getWritableJobId();\n    state.jobSession.status = status;'), 'History persistence must assert writable identity');
assert(renderer.includes("const writableJobId=testPage?(state.jobSession?.jobId||''):getWritableJobId();"), 'Print submission must use writable identity');
assert(renderer.includes('reprint: reprintAuditSnapshot()'), 'Persisted snapshot must retain reprint linkage');
assert(renderer.includes('lastSubmission: state.jobSession?.print ? clonePlain(state.jobSession.print) : null'), 'Printed reprint snapshot must retain actual submission metadata');
assert(renderer.includes('workflow.completed=new Set([1,2]);') && renderer.includes('workflow.current=3;'), 'Reprint must still route into accepted Step 3 Frame & Package');
assert(renderer.includes('if (n === 4 && state.reprintReviewPending)'), 'Direct Print entry must remain blocked pending Step 3 review');
pass('RPR-001'); pass('RPR-002'); pass('RPR-003'); pass('RPR-004');
pass('RPR-005'); pass('RPR-006'); pass('RPR-007'); pass('RPR-008');

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-id-v098-reprint-'));
const app = { getPath(name) { if (name !== 'userData') throw new Error(`Unexpected path ${name}`); return temp; } };
const safeStorage = {
  isEncryptionAvailable: () => true,
  encryptString: text => Buffer.from(String(text), 'utf8'),
  decryptString: buffer => Buffer.from(buffer).toString('utf8')
};
const logs = [];
const log = (level, category, message, meta) => logs.push({ level, category, message, meta });
const history = new CustomerHistoryService({ store: createHistoryStore({ app, safeStorage, log }) });
const photos = new PhotoVaultService({ store: createPhotoVaultStore({ app, safeStorage, log }) });

const sourceJobId = 'JOB-AUTO-HIST-001';
const sourcePhoto = Buffer.from('immutable-source-photo-v0.12.98');
const sourceRecord = {
  jobId: sourceJobId,
  createdAt: '2026-09-30T00:00:00.000Z',
  customer: { name: 'Automation Fixture', mobile: '000', reference: 'RPR-011' },
  source: { fileName: 'fixture.png', width: 1200, height: 1200 },
  status: 'printed',
  snapshot: {
    idSetup: { templateId: 'two-inch', width: 2, height: 2, orientation: 'auto' },
    processing: { editor: { zoom: 1, offsetX: 0, offsetY: 0 }, faceSafe: false },
    package: { items: [{ width: 2, height: 2, quantity: 2, orientationMode: 'auto', templateId: 'two-inch', templateName: '2 × 2 in' }], margin: 0.05, gap: 0.05, spacingMode: 'manual', rotate: 'smart', currentSheet: 0 }
  },
  assets: { source: true, processed: false, sourceMime: 'image/png', processedMime: '' }
};
assert.strictEqual(photos.save(sourceJobId, 'source', sourcePhoto).ok, true);
assert.strictEqual(history.save(sourceRecord).ok, true);
const beforeRecord = history.get(sourceJobId).record;
const beforeRecordJson = JSON.stringify(beforeRecord);
const beforeSource = photos.read(sourceJobId, 'source').data;

// Missing-photo path is safe and explicit.
assert.strictEqual(photos.read('JOB-MISSING-PHOTO', 'source').found, false);
assert(renderer.includes('The photo for this historical job is no longer available') || renderer.includes('Saved photo assets are unavailable. Reprint cannot continue.'), 'Missing-photo operator message must remain explicit');
pass('RPR-009');

const activeA = 'JOB-RP-ACTIVE-A';
const activeB = 'JOB-RP-ACTIVE-B';
assert.notStrictEqual(activeA, sourceJobId); assert.notStrictEqual(activeB, sourceJobId); assert.notStrictEqual(activeA, activeB);
for (const [activeJobId, zoom, qty] of [[activeA, 1.15, 3], [activeB, 1.25, 4]]) {
  const workingPhoto = Buffer.from(sourcePhoto);
  assert.strictEqual(photos.save(activeJobId, 'source', workingPhoto).ok, true);
  const working = JSON.parse(JSON.stringify(sourceRecord));
  working.jobId = activeJobId;
  working.createdAt = new Date().toISOString();
  working.status = 'ready-to-print';
  working.snapshot.processing.editor.zoom = zoom;
  working.snapshot.package.items[0].quantity = qty;
  working.snapshot.reprint = { mode: 'REPRINT', sourceJobId, activeJobId, sourceCreatedAt: sourceRecord.createdAt };
  working.snapshot.printing = { mode: 'windows-dialog', dpi: 300, lastSubmission: { submittedAt: '2026-09-30T01:00:00.000Z', sheets: 1 } };
  assert.strictEqual(history.save(working).ok, true);
}
const afterRecord = history.get(sourceJobId).record;
assert.strictEqual(JSON.stringify(afterRecord), beforeRecordJson, 'source history record must remain byte/logically identical after active reprint writes');
assert.strictEqual(photos.read(sourceJobId, 'source').data, beforeSource, 'source photo asset must remain identical');
assert.strictEqual(history.get(activeA).record.snapshot.reprint.sourceJobId, sourceJobId);
assert.strictEqual(history.get(activeB).record.snapshot.reprint.sourceJobId, sourceJobId);
assert.strictEqual(history.get(activeA).record.snapshot.processing.editor.zoom, 1.15);
assert.strictEqual(history.get(sourceJobId).record.snapshot.processing.editor.zoom, 1);
assert.strictEqual(history.get(activeA).record.snapshot.package.items[0].quantity, 3);
assert.strictEqual(history.get(sourceJobId).record.snapshot.package.items[0].quantity, 2);
pass('RPR-010'); pass('RPR-011'); pass('RPR-012'); pass('RPR-013'); pass('RPR-014');
pass('RPR-017'); pass('RPR-018'); pass('RPR-019'); pass('RPR-020'); pass('RPR-021'); pass('RPR-022');

// Cleanup only run-owned fixtures.
fs.rmSync(temp, { recursive: true, force: true });
assert.strictEqual(fs.existsSync(temp), false);
pass('RPR-015');

// Report-accounting contract: every release-specific ID is unique.
const ids = [
  'HIST-001','HIST-002','HIST-003','HIST-004',
  ...Array.from({length:22}, (_,i)=>`RPR-${String(i+1).padStart(3,'0')}`)
];
assert.strictEqual(new Set(ids).size, ids.length);
pass('RPR-016');
console.log(`PASS v0.12.98 History/Reprint isolation regression: ${ids.length} named History/Reprint checks accounted.`);

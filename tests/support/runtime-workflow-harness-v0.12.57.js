const assert = require('assert');
const {
  createWorkflowState,
  canEnterStep,
  completeStep,
  resetFrom,
  stepStatus
} = require('../../src/core/workflow-state.js');
const { createJobSession, updateSource } = require('../../src/core/job-session.js');
const { PackagePreset } = require('../../src/domain/PackagePreset.js');
const { PrintJob } = require('../../src/domain/PrintJob.js');
const { PrintEngine } = require('../../src/engines/PrintEngine.js');
const { packPackage } = require('../../src/layout/layout-engine.js');
const { DEFAULT_PAPER } = require('../../src/printing/print-engine.js');

function sheetDataUrl(index) {
  return `data:image/png;base64,${Buffer.from(`rush-id-runtime-sheet-${index + 1}`).toString('base64')}`;
}

class RuntimeWorkflowHarness {
  constructor() {
    this.workflow = createWorkflowState();
    this.job = null;
    this.photoLoaded = false;
    this.reviewReady = false;
    this.items = [];
    this.layoutOptions = { margin: 0, gap: 0, autoRotate: true };
    this.layout = packPackage([], this.layoutOptions);
    this.reprintReviewPending = false;
    this.printValidation = null;
    this.printJob = null;
    this.events = [];
  }

  event(type, detail = {}) {
    this.events.push({ type, ...detail });
  }

  loadPhoto({ jobId = 'JOB-RUNTIME-1', fileName = 'fixture.png', width = 1200, height = 1200, customer = {} } = {}) {
    assert(width > 0 && height > 0, 'runtime fixture photo dimensions must be positive');
    this.job = createJobSession({ jobId, customer });
    updateSource(this.job, { fileName, width, height });
    this.photoLoaded = true;
    this.event('photo-loaded', { jobId: this.job.jobId, width, height });
    return this;
  }

  enterStep(step) {
    const n = Number(step);
    if (n === 4 && this.reprintReviewPending) {
      this.workflow.currentStep = 3;
      this.event('step-blocked', { step: 4, reason: 'reprint-review-pending' });
      return false;
    }
    if (!canEnterStep(this.workflow, n)) return false;
    this.workflow.currentStep = n;
    this.event('step-entered', { step: n });
    return true;
  }

  completePhoto() {
    assert(this.photoLoaded, 'photo must be loaded before Step 1 can complete');
    assert.strictEqual(this.workflow.currentStep, 1, 'Step 1 must be current');
    assert.strictEqual(completeStep(this.workflow, 1), true);
    this.event('step-completed', { step: 1 });
    return this;
  }

  completeReview({ processed = true } = {}) {
    assert(this.photoLoaded, 'photo must exist before Step 2 can complete');
    assert.strictEqual(this.workflow.currentStep, 2, 'Step 2 must be current');
    this.reviewReady = true;
    this.processed = !!processed;
    assert.strictEqual(completeStep(this.workflow, 2), true);
    this.event('step-completed', { step: 2, processed: this.processed });
    return this;
  }

  configurePackage({ name = 'Runtime Package', items, margin = 0, gap = 0, rotate = 'smart' }) {
    const preset = new PackagePreset({
      id: 'runtime-package',
      name,
      items,
      margin,
      gap,
      spacingMode: margin === 0 && gap === 0 ? 'borderless' : 'manual',
      rotate
    });
    this.items = preset.items.map(item => ({ ...item }));
    this.layoutOptions = {
      margin: preset.margin,
      gap: preset.gap,
      autoRotate: preset.rotate !== 'no'
    };
    this.layout = packPackage(this.items, this.layoutOptions);
    this.event('package-configured', {
      totalPhotos: this.layout.totalPhotos,
      sheets: this.layout.sheets.length,
      impossible: this.layout.impossible.length
    });
    return this;
  }

  completePackage() {
    assert.strictEqual(this.workflow.currentStep, 3, 'Step 3 must be current');
    assert(this.items.length > 0, 'package must contain at least one item');
    assert(this.layout.sheets.length > 0, 'package must produce at least one 4x6 sheet');
    assert.strictEqual(this.layout.impossible.length, 0, 'package must not contain impossible placements');
    assert.strictEqual(completeStep(this.workflow, 3), true);
    if (this.reprintReviewPending) {
      this.reprintReviewPending = false;
      this.event('reprint-review-completed', { jobId: this.job?.jobId || '' });
    }
    this.event('step-completed', { step: 3, sheets: this.layout.sheets.length });
    return this;
  }

  buildPrintJob({ copies = 1 } = {}) {
    assert.strictEqual(this.workflow.currentStep, 4, 'Step 4 must be current before print raster validation');
    assert(this.layout.sheets.length > 0, 'print requires at least one sheet');
    const pages = this.layout.sheets.map((_sheet, index) => sheetDataUrl(index));
    const engine = new PrintEngine();
    this.printValidation = engine.validate({
      jobId: this.job?.jobId || 'JOB-RUNTIME',
      pages,
      copies,
      usePrintDialog: true,
      profile: {
        printerName: '',
        paper: DEFAULT_PAPER,
        dpi: 300,
        borderless: false,
        calibration: { scaleX: 1, scaleY: 1, offsetXIn: 0, offsetYIn: 0 }
      }
    });
    assert.strictEqual(this.printValidation.ok, true, this.printValidation.error || 'print validation failed');
    assert.strictEqual(this.printValidation.profile.dpi, 300, 'production runtime contract remains 300 DPI');
    assert.strictEqual(this.printValidation.profile.paper.widthIn, 6);
    assert.strictEqual(this.printValidation.profile.paper.heightIn, 4);
    assert.strictEqual(this.printValidation.pages.length, this.layout.sheets.length, 'one raster page is required per sheet');

    this.printJob = new PrintJob({
      id: this.job?.jobId || 'JOB-RUNTIME',
      paper: DEFAULT_PAPER,
      pages,
      copies,
      status: 'draft'
    });
    this.printJob.markSubmitted();
    this.event('print-submitted', { sheets: pages.length, copies, pageCount: this.printJob.pageCount() });
    return this.printValidation;
  }

  completePrint() {
    assert(this.printValidation?.ok, 'validated print job is required before Step 4 completion');
    assert.strictEqual(completeStep(this.workflow, 4), true);
    this.event('step-completed', { step: 4 });
    return this;
  }

  invalidatePackage() {
    resetFrom(this.workflow, 3);
    this.printValidation = null;
    this.printJob = null;
    this.event('workflow-invalidated', { fromStep: 3 });
    return this;
  }

  historySnapshot() {
    assert(this.job, 'job session is required');
    return {
      jobId: this.job.jobId,
      createdAt: this.job.createdAt,
      customer: { ...this.job.customer },
      source: { ...this.job.source },
      assets: { source: true, processed: this.processed !== false },
      snapshot: {
        package: {
          items: this.items.map(item => ({ ...item })),
          margin: this.layoutOptions.margin,
          gap: this.layoutOptions.gap,
          rotate: this.layoutOptions.autoRotate ? 'smart' : 'no',
          currentSheet: 0
        },
        processing: {
          faceSafe: true,
          showGuides: true,
          editor: { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0, brightness: 0, contrast: 0, saturation: 0 }
        }
      }
    };
  }

  static fromReprint(record) {
    const h = new RuntimeWorkflowHarness();
    h.job = createJobSession({ jobId: record.jobId, createdAt: record.createdAt, customer: record.customer });
    updateSource(h.job, record.source || {});
    h.photoLoaded = !!(record.assets?.source || record.assets?.processed);
    h.reviewReady = h.photoLoaded;
    h.processed = !!record.assets?.processed;
    h.items = Array.isArray(record.snapshot?.package?.items) ? record.snapshot.package.items.map(item => ({ ...item })) : [];
    h.layoutOptions = {
      margin: Number(record.snapshot?.package?.margin || 0),
      gap: Number(record.snapshot?.package?.gap || 0),
      autoRotate: record.snapshot?.package?.rotate !== 'no'
    };
    h.layout = packPackage(h.items, h.layoutOptions);
    h.workflow.completed = new Set([1, 2]);
    h.workflow.currentStep = 3;
    h.reprintReviewPending = true;
    h.event('reprint-hydrated', { jobId: h.job.jobId, items: h.items.length, sheets: h.layout.sheets.length });
    return h;
  }

  status(step) {
    return stepStatus(this.workflow, step);
  }
}

module.exports = { RuntimeWorkflowHarness };

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { PrivacyOperationsService } = require('../src/services/PrivacyOperationsService.js');

function makeService(overrides = {}) {
  const calls = [];
  const records = overrides.records || [];
  const assets = overrides.assets || {};
  const temp = overrides.temp || fs.mkdtempSync(path.join(os.tmpdir(), 'rush-privacy-ops-'));
  const privacyService = overrides.privacyService || {
    get: () => ({ ok: true, settings: { retentionDays: 30, autoCleanup: true } }),
    save: (settings) => { calls.push(['privacy.save', settings]); return { ok: true, settings }; }
  };
  const adminService = overrides.adminService || {
    requireAdmin: (token) => token === 'admin' ? { ok: true } : { ok: false, code: 'ADMIN_REQUIRED', error: 'Admin authorization required.' }
  };
  const historyService = overrides.historyService || {
    get: (jobId) => ({ ok: true, record: { jobId, source: { fileName: 'source.jpg' }, createdAt: '2026-01-01T00:00:00.000Z' } }),
    delete: (jobId) => { calls.push(['history.delete', jobId]); return { ok: true, deleted: true }; },
    listForMaintenance: () => ({ ok: true, records })
  };
  const photoVaultService = overrides.photoVaultService || {
    delete: (jobId) => { calls.push(['vault.delete', jobId]); return { ok: true, removed: 2 }; },
    read: (jobId, kind) => {
      calls.push(['vault.read', jobId, kind]);
      return assets[kind] || { ok: false, error: 'missing' };
    }
  };
  const logs = [];
  const service = new PrivacyOperationsService({
    privacyService,
    adminService,
    historyService,
    photoVaultService,
    logger: (...args) => logs.push(args),
    selectExportDirectory: async () => temp,
    now: () => Date.parse('2026-09-27T00:00:00.000Z')
  });
  return { service, calls, logs, temp };
}

(async () => {
  {
    const { service, calls, temp } = makeService();
    try {
      const denied = await service.deleteJob('JOB-1', 'bad');
      assert.strictEqual(denied.code, 'ADMIN_REQUIRED');
      assert.deepStrictEqual(calls, [], 'denied delete must have no side effects');
      const deniedPolicy = service.saveSettings({ retentionDays: 30, autoCleanup: true }, 'bad');
      assert.strictEqual(deniedPolicy.code, 'ADMIN_REQUIRED');
      assert.deepStrictEqual(calls, [], 'denied policy write must have no side effects');
    } finally { fs.rmSync(temp, { recursive: true, force: true }); }
  }

  {
    const { service, calls, temp } = makeService();
    try {
      const result = await service.deleteJob('JOB-2', 'admin');
      assert(result.ok, 'authorized delete should pass');
      assert.deepStrictEqual(calls.slice(0, 2), [['vault.delete', 'JOB-2'], ['history.delete', 'JOB-2']], 'photo assets must be removed before history');
      assert.strictEqual(result.photoAssetsRemoved, 2);
    } finally { fs.rmSync(temp, { recursive: true, force: true }); }
  }

  {
    const calls = [];
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-privacy-fail-'));
    const { service } = makeService({
      temp,
      photoVaultService: {
        delete: (jobId) => { calls.push(['vault.delete', jobId]); return { ok: false, error: 'vault locked' }; },
        read: () => ({ ok: false })
      },
      historyService: {
        delete: (jobId) => { calls.push(['history.delete', jobId]); return { ok: true }; },
        listForMaintenance: () => ({ records: [] }),
        get: () => ({ ok: false })
      }
    });
    try {
      const result = await service.deleteJob('JOB-3', 'admin');
      assert.strictEqual(result.code, 'PHOTO_DELETE_FAILED');
      assert.deepStrictEqual(calls, [['vault.delete', 'JOB-3']], 'history must be preserved if asset deletion fails');
    } finally { fs.rmSync(temp, { recursive: true, force: true }); }
  }

  {
    const records = [
      { jobId: 'OLD-1', updatedAt: '2026-07-01T00:00:00.000Z' },
      { jobId: 'RECENT-1', updatedAt: '2026-09-20T00:00:00.000Z' }
    ];
    const { service, calls, temp } = makeService({ records });
    try {
      const result = await service.runRetentionCleanup(30, 'admin');
      assert(result.ok, JSON.stringify(result));
      assert.strictEqual(result.jobsMatched, 1);
      assert.strictEqual(result.jobsDeleted, 1);
      assert.deepStrictEqual(calls.filter((c) => c[0].endsWith('delete')), [['vault.delete', 'OLD-1'], ['history.delete', 'OLD-1']]);
      const unsupported = await service.runRetentionCleanup(7, 'admin');
      assert.strictEqual(unsupported.ok, false);
    } finally { fs.rmSync(temp, { recursive: true, force: true }); }
  }

  {
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-privacy-auto-'));
    const { service, calls } = makeService({
      temp,
      privacyService: { get: () => ({ ok: true, settings: { retentionDays: 0, autoCleanup: false } }), save: () => ({ ok: true }) }
    });
    try {
      const result = await service.runAutomaticRetentionCleanup();
      assert(result.ok && result.skipped, 'disabled automatic cleanup should be a safe no-op');
      assert.deepStrictEqual(calls, []);
    } finally { fs.rmSync(temp, { recursive: true, force: true }); }
  }

  {
    const source = Buffer.from('source-image').toString('base64');
    const { service, logs, temp } = makeService({ assets: { source: { ok: true, data: source }, processed: { ok: false, error: 'not retained' } } });
    try {
      const result = await service.exportJob('JOB-EXPORT', 'admin');
      assert(result.ok, JSON.stringify(result));
      assert(fs.existsSync(path.join(result.target, 'job.json')), 'job export missing');
      assert(fs.existsSync(path.join(result.target, 'source.jpg')), 'source export missing');
      assert(fs.existsSync(path.join(result.target, 'export-manifest.json')), 'export manifest missing');
      const manifest = JSON.parse(fs.readFileSync(path.join(result.target, 'export-manifest.json'), 'utf8'));
      assert.strictEqual(manifest.assets.find((item) => item.kind === 'source').status, 'exported');
      assert.strictEqual(manifest.assets.find((item) => item.kind === 'processed').status, 'not-exported');
      const exportLog = logs.find((entry) => entry[2] === 'Customer/job data exported');
      assert(exportLog, 'export audit log missing');
      assert(!Object.prototype.hasOwnProperty.call(exportLog[3] || {}, 'target'), 'diagnostic log must not include export filesystem path');
    } finally { fs.rmSync(temp, { recursive: true, force: true }); }
  }

  console.log('PASS: v0.12.72 privacy operations enforce admin authorization, fail safely, centralize retention, and export auditable manifests without logging destination paths');
})().catch((error) => { console.error(error); process.exitCode = 1; });

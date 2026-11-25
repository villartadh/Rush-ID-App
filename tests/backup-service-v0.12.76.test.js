const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { BackupService, RENDERER_STATE_KEYS } = require('../src/services/BackupService.js');

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-id-backup-v076-'));
  const userData = path.join(tmp, 'user-data');
  const backupParent = path.join(tmp, 'backups');
  fs.mkdirSync(path.join(userData, 'data'), { recursive: true });
  fs.mkdirSync(path.join(userData, 'photo-vault'), { recursive: true });
  fs.mkdirSync(path.join(userData, 'logs'), { recursive: true });
  fs.mkdirSync(backupParent, { recursive: true });
  fs.writeFileSync(path.join(userData, 'data', 'customer-history.dat'), 'history-encrypted');
  fs.writeFileSync(path.join(userData, 'data', 'privacy-settings.dat'), 'privacy-encrypted');
  fs.writeFileSync(path.join(userData, 'data', 'admin-security.dat'), 'admin-encrypted');
  fs.writeFileSync(path.join(userData, 'printer-profiles.json'), '{"schemaVersion":1,"profiles":[]}');
  fs.writeFileSync(path.join(userData, 'photo-vault', 'vault-key.dat'), 'SAFE1:key');
  fs.writeFileSync(path.join(userData, 'photo-vault', 'JOB-1.source.bin'), Buffer.from('source-photo'));
  fs.writeFileSync(path.join(userData, 'photo-vault', 'JOB-1.processed.bin'), Buffer.from('processed-photo'));
  fs.writeFileSync(path.join(userData, 'logs', 'must-not-back-up.log'), 'private diagnostics');

  const app = { getPath(name) { assert.strictEqual(name, 'userData'); return userData; } };
  const adminService = { requireAdmin(token) { return token === 'good' ? { ok: true } : { ok: false, code: 'ADMIN_REQUIRED', error: 'Admin authorization required.' }; } };
  let validateDir = null;
  const logs = [];
  const service = new BackupService({
    app,
    adminService,
    logger: (...args) => logs.push(args),
    selectBackupParentDirectory: async () => backupParent,
    selectBackupDirectory: async () => validateDir,
    appVersion: '0.12.76',
    now: () => Date.parse('2026-09-27T09:00:00.000Z')
  });

  const unauthorized = await service.createBackup({}, 'bad');
  assert.strictEqual(unauthorized.ok, false);
  assert.strictEqual(unauthorized.code, 'ADMIN_REQUIRED');

  const rendererState = {
    'rush-id-maker.package-presets.v1': '[{"name":"Package A"}]',
    'rush-id-maker.custom-id-templates.v1': '[{"name":"40x50"}]',
    'rush-id-maker:workflow-mode:v1': 'rush',
    'rush-id-maker:last-layout:v1': '{"borderless":true}',
    'unrelated.secret.key': 'must-not-be-backed-up'
  };
  const created = await service.createBackup(rendererState, 'good');
  assert.strictEqual(created.ok, true, created.error);
  assert.strictEqual(created.verification.ok, true);
  assert.strictEqual(created.fileCount, 8);
  assert(fs.existsSync(path.join(created.target, 'backup-manifest.json')));
  assert(fs.existsSync(path.join(created.target, 'app-data', 'data', 'customer-history.dat')));
  assert(fs.existsSync(path.join(created.target, 'app-data', 'photo-vault', 'vault-key.dat')));
  assert(!fs.existsSync(path.join(created.target, 'app-data', 'logs', 'must-not-back-up.log')));

  const state = JSON.parse(fs.readFileSync(path.join(created.target, 'renderer-state.json'), 'utf8'));
  assert.strictEqual(state.schemaVersion, 1);
  assert.deepStrictEqual(Object.keys(state.values).sort(), [...RENDERER_STATE_KEYS].sort());
  assert.strictEqual(state.values['unrelated.secret.key'], undefined);

  validateDir = created.target;
  const valid = await service.validateBackup('good');
  assert.strictEqual(valid.ok, true, valid.error);
  assert.strictEqual(valid.failureCount, 0);
  assert.strictEqual(valid.exactVersionMatch, true);
  assert.strictEqual(valid.restoreSupported, false);
  assert(valid.restoreStatus.includes('disabled'));

  fs.appendFileSync(path.join(created.target, 'app-data', 'data', 'customer-history.dat'), '-tampered');
  const tampered = await service.validateBackup('good');
  assert.strictEqual(tampered.ok, false);
  assert(tampered.failures.some((item) => item.path === 'app-data/data/customer-history.dat' && item.reason === 'sha256-mismatch'));

  const unsafeDir = path.join(tmp, 'unsafe-backup');
  fs.mkdirSync(unsafeDir);
  fs.writeFileSync(path.join(unsafeDir, 'renderer-state.json'), JSON.stringify({ schemaVersion: 1, values: {} }));
  fs.writeFileSync(path.join(unsafeDir, 'backup-manifest.json'), JSON.stringify({
    schemaVersion: 1,
    product: 'Rush ID Maker',
    appVersion: '0.12.76',
    files: [{ path: '../escape.txt', bytes: 0, sha256: 'x' }]
  }));
  validateDir = unsafeDir;
  const unsafe = await service.validateBackup('good');
  assert.strictEqual(unsafe.ok, false);
  assert(unsafe.failures.some((item) => item.reason === 'unsafe-path'));

  const canceled = new BackupService({ app, adminService, selectBackupParentDirectory: async () => null, appVersion: '0.12.76' });
  const canceledResult = await canceled.createBackup({}, 'good');
  assert.strictEqual(canceledResult.canceled, true);

  assert(logs.some((item) => item[1] === 'BACKUP' && String(item[2]).includes('created and verified')));
  console.log('PASS: v0.12.76 BackupService creates an Admin-authorized allowlisted backup, hashes every file, excludes logs/unowned data, validates integrity, and blocks tampered/unsafe manifests');
})().catch((error) => { console.error(error); process.exit(1); });

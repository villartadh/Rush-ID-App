const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { BackupService } = require('../src/services/BackupService.js');

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-id-backup-v077-'));
  try {
    const userData = path.join(tmp, 'user-data');
    const backupParent = path.join(tmp, 'backups');
    fs.mkdirSync(path.join(userData, 'data'), { recursive: true });
    fs.mkdirSync(backupParent, { recursive: true });
    fs.writeFileSync(path.join(userData, 'data', 'customer-history.dat'), 'history');

    const app = { getPath(name) { assert.strictEqual(name, 'userData'); return userData; } };
    const adminService = { requireAdmin(token) { return token === 'good' ? { ok: true } : { ok: false, code: 'ADMIN_REQUIRED', error: 'Admin required.' }; } };
    let validationSelection = null;
    let suggestedDirectory = null;
    const service = new BackupService({
      app,
      adminService,
      selectBackupParentDirectory: async () => backupParent,
      selectBackupDirectory: async (suggested) => { suggestedDirectory = suggested; return validationSelection; },
      appVersion: '0.12.77',
      now: () => Date.parse('2026-09-27T11:30:00.000Z')
    });

    const created = await service.createBackup({}, 'good');
    assert.strictEqual(created.ok, true, created.error);
    assert(fs.existsSync(path.join(created.target, 'backup-manifest.json')));

    // Exact folder returned by Create Backup must validate and be suggested by the native picker.
    validationSelection = created.target;
    const exact = await service.validateBackup('good');
    assert.strictEqual(suggestedDirectory, created.target);
    assert.strictEqual(exact.ok, true, exact.error);
    assert.strictEqual(exact.selectionMode, 'exact-backup-root');
    assert.strictEqual(exact.folderName, path.basename(created.target));

    // Reproduce the Windows UAT mistake/ambiguity: selecting the parent containing one generated backup.
    validationSelection = backupParent;
    const parent = await service.validateBackup('good');
    assert.strictEqual(parent.ok, true, parent.error);
    assert.strictEqual(parent.selectionMode, 'parent-folder-single-backup');
    assert.strictEqual(parent.folderName, path.basename(created.target));

    // Never guess when a parent contains more than one backup.
    const second = path.join(backupParent, 'Rush-ID-Maker-Backup-20260927-120000Z');
    fs.mkdirSync(second);
    fs.copyFileSync(path.join(created.target, 'backup-manifest.json'), path.join(second, 'backup-manifest.json'));
    validationSelection = backupParent;
    const ambiguous = await service.validateBackup('good');
    assert.strictEqual(ambiguous.ok, false);
    assert.strictEqual(ambiguous.selectionMode, 'parent-folder-multiple-backups');
    assert(/multiple Rush ID Maker backups/i.test(ambiguous.error));

    // A random folder produces an actionable error instead of the old opaque manifest failure.
    const wrong = path.join(tmp, 'wrong-folder');
    fs.mkdirSync(wrong);
    validationSelection = wrong;
    const missing = await service.validateBackup('good');
    assert.strictEqual(missing.ok, false);
    assert.strictEqual(missing.selectionMode, 'manifest-not-found');
    assert(/Rush-ID-Maker-Backup/i.test(missing.error));

    console.log('PASS: v0.12.77 validates the exact created backup root, safely resolves a single-backup parent, refuses ambiguous parents, and suggests the last created backup in the folder picker');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
})().catch((error) => { console.error(error); process.exit(1); });

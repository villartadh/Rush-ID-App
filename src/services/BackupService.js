const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const BACKUP_SCHEMA_VERSION = 1;
const RENDERER_STATE_KEYS = Object.freeze([
  'rush-id-maker.package-presets.v1',
  'rush-id-maker.custom-id-templates.v1',
  'rush-id-maker:workflow-mode:v1',
  'rush-id-maker:last-layout:v1'
]);

class BackupService {
  constructor({
    app,
    adminService,
    logger = () => {},
    selectBackupParentDirectory = async () => null,
    selectBackupDirectory = async () => null,
    fsModule = fs,
    pathModule = path,
    cryptoModule = crypto,
    now = () => Date.now(),
    appVersion = '0.0.0'
  } = {}) {
    if (!app || typeof app.getPath !== 'function') throw new Error('BackupService requires the Electron app path provider.');
    this.app = app;
    this.admin = adminService;
    this.logger = logger;
    this.selectBackupParentDirectory = selectBackupParentDirectory;
    this.selectBackupDirectory = selectBackupDirectory;
    this.fs = fsModule;
    this.path = pathModule;
    this.crypto = cryptoModule;
    this.now = now;
    this.appVersion = String(appVersion || '0.0.0');
    this.lastCreatedTarget = null;
  }

  async createBackup(rendererState, adminToken) {
    const auth = this.#authorize(adminToken);
    if (!auth.ok) return auth;

    const parent = await Promise.resolve(this.selectBackupParentDirectory());
    if (!parent) return { ok: false, canceled: true };

    const stamp = this.#timestampForName(this.now());
    const folderName = `Rush-ID-Maker-Backup-${stamp}`;
    const finalDir = this.path.join(parent, folderName);
    const tempDir = `${finalDir}.partial-${process.pid}-${Date.now()}`;

    try {
      if (this.fs.existsSync(finalDir)) return { ok: false, error: 'A backup with this timestamp already exists. Please try again.' };
      this.fs.mkdirSync(tempDir, { recursive: true });

      const entries = [];
      const userData = this.app.getPath('userData');
      const fixedFiles = [
        'data/customer-history.dat',
        'data/privacy-settings.dat',
        'data/admin-security.dat',
        'printer-profiles.json'
      ];

      for (const rel of fixedFiles) this.#copyIfPresent(userData, rel, tempDir, entries);

      const vaultRoot = this.path.join(userData, 'photo-vault');
      if (this.fs.existsSync(vaultRoot)) {
        for (const absolute of this.#walkFiles(vaultRoot)) {
          const rel = this.path.relative(userData, absolute).split(this.path.sep).join('/');
          this.#copyIfPresent(userData, rel, tempDir, entries);
        }
      }

      const statePayload = this.#sanitizeRendererState(rendererState);
      const rendererRel = 'renderer-state.json';
      const rendererAbs = this.path.join(tempDir, rendererRel);
      this.fs.writeFileSync(rendererAbs, JSON.stringify({ schemaVersion: 1, values: statePayload }, null, 2), 'utf8');
      entries.push(this.#fileEntry(rendererAbs, rendererRel));

      entries.sort((a, b) => a.path.localeCompare(b.path));
      const createdAt = new Date(this.now()).toISOString();
      const totalBytes = entries.reduce((sum, item) => sum + item.bytes, 0);
      const manifest = {
        schemaVersion: BACKUP_SCHEMA_VERSION,
        product: 'Rush ID Maker',
        appVersion: this.appVersion,
        createdAt,
        backupType: 'local-managed-data',
        restoreSupport: 'validation-only',
        encryptionScope: 'Some records use Windows OS-backed encryption and may be tied to the Windows user/profile that created them.',
        securityNotice: 'This backup can contain customer data and encrypted photo assets. Store it securely and do not include it in support archives.',
        rendererStateKeys: [...RENDERER_STATE_KEYS],
        fileCount: entries.length,
        totalBytes,
        files: entries
      };
      this.fs.writeFileSync(this.path.join(tempDir, 'backup-manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

      const verification = this.#validateDirectory(tempDir, { requireAdmin: false });
      if (!verification.ok) throw new Error(`Backup verification failed: ${verification.error || 'integrity check failed'}`);

      this.fs.renameSync(tempDir, finalDir);
      this.lastCreatedTarget = finalDir;
      this.#log('INFO', 'BACKUP', 'Local managed-data backup created and verified', {
        fileCount: manifest.fileCount,
        totalBytes: manifest.totalBytes,
        appVersion: manifest.appVersion
      });
      return {
        ok: true,
        folderName,
        target: finalDir,
        fileCount: manifest.fileCount,
        totalBytes: manifest.totalBytes,
        manifest,
        verification: { ok: true, failureCount: 0 }
      };
    } catch (error) {
      try { if (this.fs.existsSync(tempDir)) this.fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
      this.#log('ERROR', 'BACKUP', 'Local backup creation failed', { error: this.#message(error) });
      return { ok: false, error: this.#message(error) };
    }
  }

  async validateBackup(adminToken) {
    const auth = this.#authorize(adminToken);
    if (!auth.ok) return auth;
    const selectedDirectory = await Promise.resolve(this.selectBackupDirectory(this.lastCreatedTarget));
    if (!selectedDirectory) return { ok: false, canceled: true };
    const resolved = this.#resolveBackupRoot(selectedDirectory);
    if (!resolved.ok) {
      const result = { ok: false, error: resolved.error, failureCount: 1, selectionMode: resolved.selectionMode || 'invalid-selection' };
      this.#log('WARN', 'BACKUP', 'Backup integrity validation failed', { failureCount: 1, error: result.error });
      return result;
    }
    const result = this.#validateDirectory(resolved.directory, { requireAdmin: false });
    result.selectionMode = resolved.selectionMode;
    result.folderName = this.path.basename(resolved.directory);
    if (result.ok) {
      this.#log('INFO', 'BACKUP', 'Backup integrity validation completed', {
        fileCount: result.fileCount,
        totalBytes: result.totalBytes,
        backupVersion: result.backupVersion,
        exactVersionMatch: result.exactVersionMatch
      });
    } else {
      this.#log('WARN', 'BACKUP', 'Backup integrity validation failed', {
        failureCount: result.failureCount || 1,
        error: result.error || 'validation-failed'
      });
    }
    return result;
  }

  validateDirectoryForTest(directory) {
    return this.#validateDirectory(directory, { requireAdmin: false });
  }

  #validateDirectory(directory) {
    try {
      const manifestPath = this.path.join(directory, 'backup-manifest.json');
      if (!this.fs.existsSync(manifestPath)) return { ok: false, error: 'backup-manifest.json was not found.', failureCount: 1 };
      const manifest = JSON.parse(this.fs.readFileSync(manifestPath, 'utf8'));
      if (manifest?.schemaVersion !== BACKUP_SCHEMA_VERSION || manifest?.product !== 'Rush ID Maker' || !Array.isArray(manifest.files)) {
        return { ok: false, error: 'Unsupported or invalid Rush ID Maker backup manifest.', failureCount: 1 };
      }

      const failures = [];
      let totalBytes = 0;
      for (const entry of manifest.files) {
        const rel = String(entry?.path || '');
        if (!this.#safeRelativePath(rel)) {
          failures.push({ path: rel, reason: 'unsafe-path' });
          continue;
        }
        const absolute = this.path.join(directory, ...rel.split('/'));
        if (!this.fs.existsSync(absolute) || !this.fs.statSync(absolute).isFile()) {
          failures.push({ path: rel, reason: 'missing-file' });
          continue;
        }
        const actualHash = this.#sha256(absolute);
        const bytes = this.fs.statSync(absolute).size;
        totalBytes += bytes;
        if (actualHash !== entry.sha256) failures.push({ path: rel, reason: 'sha256-mismatch' });
        if (Number(entry.bytes) !== bytes) failures.push({ path: rel, reason: 'size-mismatch' });
      }

      const rendererPath = this.path.join(directory, 'renderer-state.json');
      if (this.fs.existsSync(rendererPath)) {
        const parsed = JSON.parse(this.fs.readFileSync(rendererPath, 'utf8'));
        if (parsed?.schemaVersion !== 1 || typeof parsed?.values !== 'object' || Array.isArray(parsed.values)) failures.push({ path: 'renderer-state.json', reason: 'invalid-renderer-state' });
      }

      return {
        ok: failures.length === 0,
        error: failures.length ? 'One or more backup files failed integrity validation.' : null,
        failureCount: failures.length,
        failures,
        fileCount: manifest.files.length,
        totalBytes,
        backupVersion: String(manifest.appVersion || ''),
        currentVersion: this.appVersion,
        exactVersionMatch: String(manifest.appVersion || '') === this.appVersion,
        restoreSupported: false,
        restoreStatus: 'Restore is intentionally disabled until a separately accepted restore release; backups are created and validated before destructive recovery is introduced.',
        manifest
      };
    } catch (error) {
      return { ok: false, error: this.#message(error), failureCount: 1, failures: [] };
    }
  }

  #resolveBackupRoot(selectedDirectory) {
    try {
      const selected = this.path.resolve(String(selectedDirectory || ''));
      if (!selected || !this.fs.existsSync(selected) || !this.fs.statSync(selected).isDirectory()) {
        return { ok: false, error: 'The selected backup folder does not exist or is not a directory.', selectionMode: 'invalid-selection' };
      }
      const directManifest = this.path.join(selected, 'backup-manifest.json');
      if (this.fs.existsSync(directManifest) && this.fs.statSync(directManifest).isFile()) {
        return { ok: true, directory: selected, selectionMode: 'exact-backup-root' };
      }
      const candidates = this.fs.readdirSync(selected, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && /^Rush-ID-Maker-Backup-/.test(entry.name))
        .map((entry) => this.path.join(selected, entry.name))
        .filter((candidate) => {
          try { return this.fs.statSync(this.path.join(candidate, 'backup-manifest.json')).isFile(); }
          catch { return false; }
        });
      if (candidates.length === 1) {
        return { ok: true, directory: candidates[0], selectionMode: 'parent-folder-single-backup' };
      }
      if (candidates.length > 1) {
        return { ok: false, error: 'The selected folder contains multiple Rush ID Maker backups. Select the specific backup folder you want to validate.', selectionMode: 'parent-folder-multiple-backups' };
      }
      return { ok: false, error: 'backup-manifest.json was not found. Select the Rush-ID-Maker-Backup-... folder created by Create backup.', selectionMode: 'manifest-not-found' };
    } catch (error) {
      return { ok: false, error: this.#message(error), selectionMode: 'resolver-error' };
    }
  }

  #copyIfPresent(userData, rel, tempDir, entries) {
    const source = this.path.join(userData, ...String(rel).split('/'));
    if (!this.fs.existsSync(source) || !this.fs.statSync(source).isFile()) return;
    const targetRel = `app-data/${String(rel).split('\\').join('/')}`;
    const target = this.path.join(tempDir, ...targetRel.split('/'));
    this.fs.mkdirSync(this.path.dirname(target), { recursive: true });
    this.fs.copyFileSync(source, target);
    entries.push(this.#fileEntry(target, targetRel));
  }

  #fileEntry(absolute, rel) {
    const stat = this.fs.statSync(absolute);
    return { path: rel.split('\\').join('/'), bytes: stat.size, sha256: this.#sha256(absolute) };
  }

  #walkFiles(root) {
    const out = [];
    const visit = (dir) => {
      const names = this.fs.readdirSync(dir).sort();
      for (const name of names) {
        const absolute = this.path.join(dir, name);
        const stat = this.fs.statSync(absolute);
        if (stat.isDirectory()) visit(absolute);
        else if (stat.isFile()) out.push(absolute);
      }
    };
    visit(root);
    return out;
  }

  #sanitizeRendererState(input) {
    const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
    const output = {};
    for (const key of RENDERER_STATE_KEYS) {
      const value = source[key];
      if (value == null) continue;
      if (typeof value !== 'string') continue;
      if (Buffer.byteLength(value, 'utf8') > 2 * 1024 * 1024) continue;
      output[key] = value;
    }
    return output;
  }

  #safeRelativePath(rel) {
    if (!rel || rel.includes('\\') || rel.startsWith('/') || /^[a-zA-Z]:/.test(rel)) return false;
    const normalized = this.path.posix.normalize(rel);
    return normalized === rel && !normalized.startsWith('../') && normalized !== '..';
  }

  #sha256(file) {
    return this.crypto.createHash('sha256').update(this.fs.readFileSync(file)).digest('hex');
  }

  #timestampForName(value) {
    return new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z').replace('T', '-');
  }

  #authorize(token) {
    if (!this.admin || typeof this.admin.requireAdmin !== 'function') return { ok: false, error: 'Admin service unavailable.', code: 'ADMIN_REQUIRED' };
    return this.admin.requireAdmin(token);
  }

  #log(level, category, message, meta) {
    try { this.logger(level, category, message, meta); } catch {}
  }

  #message(error) { return error?.message || String(error); }
}

module.exports = { BackupService, BACKUP_SCHEMA_VERSION, RENDERER_STATE_KEYS };

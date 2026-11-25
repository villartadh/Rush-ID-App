const fs = require('fs');
const path = require('path');

const SUPPORTED_RETENTION_DAYS = new Set([30, 90, 180, 365]);

class PrivacyOperationsService {
  constructor({
    privacyService,
    adminService,
    historyService,
    photoVaultService,
    logger = () => {},
    selectExportDirectory = async () => null,
    fsModule = fs,
    pathModule = path,
    now = () => Date.now()
  } = {}) {
    this.privacy = privacyService;
    this.admin = adminService;
    this.history = historyService;
    this.photos = photoVaultService;
    this.logger = logger;
    this.selectExportDirectory = selectExportDirectory;
    this.fs = fsModule;
    this.path = pathModule;
    this.now = now;
  }

  getSettings() {
    return this.#requireService(this.privacy, 'privacy settings').get();
  }

  saveSettings(settings, adminToken) {
    const auth = this.#authorize(adminToken);
    if (!auth.ok) return auth;
    try {
      return this.#requireService(this.privacy, 'privacy settings').save(settings);
    } catch (error) {
      this.#log('ERROR', 'PRIVACY', 'Privacy policy save failed', { error: this.#message(error) });
      return { ok: false, error: this.#message(error) };
    }
  }

  async deleteJob(jobId, adminToken) {
    const auth = this.#authorize(adminToken);
    if (!auth.ok) return auth;
    try {
      const vault = await Promise.resolve(this.#requireService(this.photos, 'photo vault').delete(jobId));
      if (vault?.ok === false) {
        this.#log('ERROR', 'PRIVACY', 'Customer/job deletion stopped because photo assets could not be removed', { jobId, error: vault.error || 'Photo asset deletion failed.' });
        return { ok: false, code: 'PHOTO_DELETE_FAILED', error: vault.error || 'Photo assets could not be removed. No history record was deleted.' };
      }

      const history = this.#requireService(this.history, 'customer history').delete(jobId);
      if (!history?.ok) {
        this.#log('WARN', 'PRIVACY', 'Photo assets removed but customer/job history deletion failed', { jobId, removedPhotoAssets: Number(vault?.removed || 0), error: history?.error || 'History deletion failed.' });
        return {
          ok: false,
          code: 'PARTIAL_DELETE',
          error: history?.error || 'Photo assets were removed, but the customer/job history record could not be deleted.',
          photoAssetsRemoved: Number(vault?.removed || 0),
          historyDeleted: false
        };
      }

      this.#log('INFO', 'PRIVACY', 'Customer/job data deleted', { jobId, removedPhotoAssets: Number(vault?.removed || 0), historyDeleted: true });
      return { ...history, photoAssetsRemoved: Number(vault?.removed || 0), historyDeleted: true };
    } catch (error) {
      this.#log('ERROR', 'PRIVACY', 'Customer/job data deletion failed', { jobId, error: this.#message(error) });
      return { ok: false, error: this.#message(error) };
    }
  }

  async deletePhotoAssets(jobId, adminToken) {
    const auth = this.#authorize(adminToken);
    if (!auth.ok) return auth;
    try {
      return await Promise.resolve(this.#requireService(this.photos, 'photo vault').delete(jobId));
    } catch (error) {
      this.#log('ERROR', 'PRIVACY', 'Photo asset deletion failed', { jobId, error: this.#message(error) });
      return { ok: false, error: this.#message(error) };
    }
  }

  async runRetentionCleanup(retentionDays, adminToken) {
    const auth = this.#authorize(adminToken);
    if (!auth.ok) return auth;
    return this.#cleanup(retentionDays, { automatic: false });
  }

  async runAutomaticRetentionCleanup() {
    try {
      const result = this.getSettings();
      const settings = result?.settings || {};
      if (!settings.autoCleanup || !settings.retentionDays) {
        return { ok: true, skipped: true, reason: 'automatic-cleanup-disabled' };
      }
      return this.#cleanup(settings.retentionDays, { automatic: true });
    } catch (error) {
      this.#log('ERROR', 'PRIVACY', 'Automatic retention cleanup failed', { error: this.#message(error) });
      return { ok: false, error: this.#message(error) };
    }
  }

  async exportJob(jobId, adminToken) {
    const auth = this.#authorize(adminToken);
    if (!auth.ok) return auth;

    try {
      const history = this.#requireService(this.history, 'customer history');
      const photos = this.#requireService(this.photos, 'photo vault');
      const result = history.get(jobId);
      if (!result?.ok || !result.record) return { ok: false, error: 'Job record not found.' };

      const parent = await Promise.resolve(this.selectExportDirectory());
      if (!parent) return { ok: false, canceled: true };

      const safeId = String(jobId).replace(/[^a-zA-Z0-9_-]/g, '_');
      const target = this.path.join(parent, `rush-id-export-${safeId}`);
      this.fs.mkdirSync(target, { recursive: true });

      const exportedAt = new Date(this.now()).toISOString();
      const exportedRecord = JSON.parse(JSON.stringify(result.record));
      exportedRecord.exportedAt = exportedAt;
      this.fs.writeFileSync(this.path.join(target, 'job.json'), JSON.stringify(exportedRecord, null, 2), 'utf8');

      const assets = [];
      for (const kind of ['source', 'processed']) {
        const asset = photos.read(jobId, kind);
        if (!asset?.ok || !asset.data) {
          assets.push({ kind, status: 'not-exported', reason: asset?.error || 'asset-unavailable' });
          continue;
        }
        let extension = '.png';
        if (kind === 'source') {
          const sourceExt = this.path.extname(String(result.record.source?.fileName || '')).toLowerCase();
          extension = ['.jpg', '.jpeg', '.webp', '.png'].includes(sourceExt) ? sourceExt : '.bin';
        }
        const fileName = `${kind}${extension}`;
        this.fs.writeFileSync(this.path.join(target, fileName), Buffer.from(asset.data, 'base64'));
        assets.push({ kind, status: 'exported', file: fileName });
      }

      const manifest = {
        schemaVersion: 1,
        jobId: String(jobId),
        exportedAt,
        record: 'job.json',
        assets
      };
      this.fs.writeFileSync(this.path.join(target, 'export-manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

      const filesExported = 1 + assets.filter((item) => item.status === 'exported').length + 1;
      const missingAssets = assets.filter((item) => item.status !== 'exported').length;
      this.#log('INFO', 'PRIVACY', 'Customer/job data exported', { jobId, filesExported, missingAssets });
      return { ok: true, target, filesExported, missingAssets, manifest };
    } catch (error) {
      this.#log('ERROR', 'PRIVACY', 'Customer/job data export failed', { jobId, error: this.#message(error) });
      return { ok: false, error: this.#message(error) };
    }
  }

  async #cleanup(retentionDays, { automatic }) {
    const days = Number(retentionDays);
    if (!SUPPORTED_RETENTION_DAYS.has(days)) return { ok: false, error: 'Unsupported retention period.' };

    try {
      const cutoff = this.now() - days * 24 * 60 * 60 * 1000;
      const history = this.#requireService(this.history, 'customer history');
      const photos = this.#requireService(this.photos, 'photo vault');
      const records = history.listForMaintenance().records || [];
      const targets = records.filter((record) => {
        const timestamp = Date.parse(record.updatedAt || record.createdAt || '');
        return Number.isFinite(timestamp) && timestamp < cutoff;
      });

      let jobsDeleted = 0;
      let photoAssetsRemoved = 0;
      let failureCount = 0;
      for (const record of targets) {
        try {
          const vault = await Promise.resolve(photos.delete(record.jobId));
          if (vault?.ok === false) {
            failureCount += 1;
            continue;
          }
          photoAssetsRemoved += Number(vault?.removed || 0);
          const deleted = history.delete(record.jobId);
          if (deleted?.ok) jobsDeleted += 1;
          else failureCount += 1;
        } catch {
          failureCount += 1;
        }
      }

      const summary = {
        ok: failureCount === 0,
        ...(failureCount ? { code: 'PARTIAL_CLEANUP', error: `Cleanup completed with ${failureCount} item failure${failureCount === 1 ? '' : 's'}.` } : {}),
        retentionDays: days,
        jobsMatched: targets.length,
        jobsDeleted,
        photoAssetsRemoved,
        failureCount
      };
      this.#log(failureCount ? 'WARN' : 'INFO', 'PRIVACY', automatic ? 'Automatic retention cleanup checked' : 'Retention cleanup completed', {
        retentionDays: days,
        cutoff: new Date(cutoff).toISOString(),
        jobsMatched: targets.length,
        jobsDeleted,
        photoAssetsRemoved,
        failureCount
      });
      return summary;
    } catch (error) {
      this.#log('ERROR', 'PRIVACY', automatic ? 'Automatic retention cleanup failed' : 'Retention cleanup failed', { error: this.#message(error) });
      return { ok: false, error: this.#message(error) };
    }
  }

  #authorize(token) {
    try {
      return this.#requireService(this.admin, 'administrator security').requireAdmin(token);
    } catch (error) {
      return { ok: false, error: this.#message(error) };
    }
  }

  #requireService(service, name) {
    if (!service) throw new Error(`${name} service is unavailable.`);
    return service;
  }

  #log(level, category, message, meta) {
    try { this.logger(level, category, message, meta); } catch {}
  }

  #message(error) {
    return error?.message || String(error);
  }
}

module.exports = { PrivacyOperationsService, SUPPORTED_RETENTION_DAYS };

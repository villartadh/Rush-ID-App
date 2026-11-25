const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function createHistoryStore({ app, safeStorage, log }) {
  const dir = path.join(app.getPath('userData'), 'data');
  const file = path.join(dir, 'customer-history.dat');
  fs.mkdirSync(dir, { recursive: true });

  function readAll() {
    try {
      if (!fs.existsSync(file)) return [];
      const raw = fs.readFileSync(file, 'utf8');
      if (!raw) return [];
      if (raw.startsWith('SAFE1:') && safeStorage.isEncryptionAvailable()) {
        const buf = safeStorage.decryptString(Buffer.from(raw.slice(6), 'base64'));
        return JSON.parse(buf);
      }
      return JSON.parse(raw);
    } catch (error) {
      log('ERROR', 'HISTORY', 'Customer history read failed', { error: error.message || String(error) });
      return [];
    }
  }

  function writeAll(records) {
    // atomic write
    const tmp = `${file}.tmp`;
    const json = JSON.stringify(records);
    let payload = json;
    if (safeStorage.isEncryptionAvailable()) {
      payload = `SAFE1:${safeStorage.encryptString(json).toString('base64')}`;
    }
    fs.writeFileSync(tmp, payload, 'utf8');
    fs.renameSync(tmp, file);
  }

  function sanitize(job) {
    return {
      schemaVersion: 1,
      jobId: String(job.jobId || ''),
      createdAt: job.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      customer: {
        name: String(job.customer?.name || '').trim().slice(0, 120),
        mobile: String(job.customer?.mobile || '').trim().slice(0, 32),
        reference: String(job.customer?.reference || '').trim().slice(0, 120)
      },
      source: {
        fileName: String(job.source?.fileName || '').trim().slice(0, 255),
        width: Number(job.source?.width || 0),
        height: Number(job.source?.height || 0)
      },
      status: String(job.status || 'active'),
      snapshot: job.snapshot && typeof job.snapshot === 'object' ? JSON.parse(JSON.stringify(job.snapshot)) : null,
      assets: job.assets && typeof job.assets === 'object' ? { source: !!job.assets.source, processed: !!job.assets.processed, sourceMime: String(job.assets.sourceMime || '').slice(0, 100), processedMime: String(job.assets.processedMime || '').slice(0, 100) } : { source:false, processed:false, sourceMime:'', processedMime:'' }
    };
  }

  return {
    file,
    save(job) {
      const record = sanitize(job);
      const records = readAll();
      const index = records.findIndex(x => x.jobId === record.jobId);
      if (index >= 0) records[index] = { ...records[index], ...record, customer: record.customer, source: record.source };
      else records.unshift(record);
      records.splice(5000);
      writeAll(records);
      log('INFO', 'HISTORY', 'Customer/job history saved', { jobId: record.jobId });
      return { ok: true, record };
    },
    search(query = '', limit = 20) {
      const q = String(query || '').trim().toLowerCase();
      const records = readAll();
      const result = q ? records.filter(r => [r.jobId, r.customer.name, r.customer.mobile, r.customer.reference].some(v => String(v || '').toLowerCase().includes(q))) : records;
      return { ok: true, records: result.slice(0, Math.max(1, Math.min(100, Number(limit) || 20))) };
    },
    get(jobId) {
      const record = readAll().find(r => r.jobId === jobId);
      return { ok: !!record, record: record || null };
    },
    listForMaintenance() { return { ok: true, records: readAll() }; },
    delete(jobId) {
      const records = readAll();
      const next = records.filter(r => r.jobId !== jobId);
      writeAll(next);
      return { ok: next.length !== records.length };
    },
    info() { return { file, encrypted: safeStorage.isEncryptionAvailable(), count: readAll().length }; }
  };
}

module.exports = { createHistoryStore };

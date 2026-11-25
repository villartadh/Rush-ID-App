const fs = require('fs');
const path = require('path');

const DEFAULTS = Object.freeze({
  schemaVersion: 1,
  retentionDays: 0,
  autoCleanup: false
});

function createPrivacyStore({ app, safeStorage, log }) {
  const dir = path.join(app.getPath('userData'), 'data');
  const file = path.join(dir, 'privacy-settings.dat');
  fs.mkdirSync(dir, { recursive: true });

  function read() {
    try {
      if (!fs.existsSync(file)) return { ...DEFAULTS };
      const raw = fs.readFileSync(file, 'utf8');
      if (!raw) return { ...DEFAULTS };
      let json = raw;
      if (raw.startsWith('SAFE1:') && safeStorage.isEncryptionAvailable()) {
        json = safeStorage.decryptString(Buffer.from(raw.slice(6), 'base64'));
      }
      const parsed = JSON.parse(json);
      return {
        schemaVersion: 1,
        retentionDays: [0, 30, 90, 180, 365].includes(Number(parsed.retentionDays)) ? Number(parsed.retentionDays) : 0,
        autoCleanup: parsed.autoCleanup === true
      };
    } catch (error) {
      log('ERROR', 'PRIVACY', 'Privacy settings read failed', { error: error.message || String(error) });
      return { ...DEFAULTS };
    }
  }

  function write(value) {
    const settings = {
      schemaVersion: 1,
      retentionDays: [0, 30, 90, 180, 365].includes(Number(value?.retentionDays)) ? Number(value.retentionDays) : 0,
      autoCleanup: value?.autoCleanup === true && [30, 90, 180, 365].includes(Number(value?.retentionDays))
    };
    const json = JSON.stringify(settings);
    let payload = json;
    if (safeStorage.isEncryptionAvailable()) payload = `SAFE1:${safeStorage.encryptString(json).toString('base64')}`;
    // atomic persistence: write the complete settings payload to a temporary file, then rename it.
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, payload, 'utf8');
    fs.renameSync(tmp, file);
    log('INFO', 'PRIVACY', 'Privacy settings saved', settings);
    return { ok: true, settings };
  }

  return {
    file,
    get() { return { ok: true, settings: read(), encrypted: safeStorage.isEncryptionAvailable() }; },
    save(value) { return write(value); }
  };
}

module.exports = { DEFAULTS, createPrivacyStore };

const fs = require('fs');
const path = require('path');
const { normalizePrintProfile, DEFAULT_PAPER } = require('./print-engine.js');

function createPrinterProfileStore({ app, log = () => {} }) {
  const file = path.join(app.getPath('userData'), 'printer-profiles.json');
  const defaults = { schemaVersion: 1, profiles: [] };

  function read() {
    try {
      if (!fs.existsSync(file)) return { ...defaults };
      const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
      return {
        schemaVersion: 1,
        profiles: Array.isArray(parsed.profiles) ? parsed.profiles.map(normalizePrintProfile) : []
      };
    } catch (error) {
      log('ERROR', 'PRINT_PROFILE', 'Could not read printer profiles', { error: error.message || String(error) });
      return { ...defaults };
    }
  }

  function write(data) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const temp = `${file}.tmp-${process.pid}-${Date.now()}`;
    fs.writeFileSync(temp, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(temp, file);
  }

  function list() { return read().profiles; }
  function save(input) {
    const profile = normalizePrintProfile(input);
    if (!profile.printerName) return { ok: false, error: 'Printer name is required.' };
    if (!profile.id) profile.id = `PRN-${Date.now().toString(36)}`;
    const data = read();
    const index = data.profiles.findIndex(p => p.id === profile.id);
    if (index >= 0) data.profiles[index] = profile; else data.profiles.push(profile);
    write(data);
    return { ok: true, profile };
  }
  function remove(id) {
    const data = read();
    const before = data.profiles.length;
    data.profiles = data.profiles.filter(p => p.id !== String(id));
    if (data.profiles.length !== before) write(data);
    return { ok: true, removed: before - data.profiles.length };
  }
  function info() { return { ok: true, file, schemaVersion: 1, count: read().profiles.length, defaultPaper: DEFAULT_PAPER }; }
  return { list, save, remove, info };
}
module.exports = { createPrinterProfileStore };

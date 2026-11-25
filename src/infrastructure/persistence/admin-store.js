const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFAULTS = Object.freeze({ schemaVersion: 1, configured: false });
const PIN_RE = /^\d{6}$/;
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;
const SESSION_MS = 15 * 60 * 1000;

function createAdminStore({ app, safeStorage, log }) {
  const dir = path.join(app.getPath('userData'), 'data');
  const file = path.join(dir, 'admin-security.dat');
  fs.mkdirSync(dir, { recursive: true });
  let session = null;
  let failures = 0;
  let lockedUntil = 0;

  function encryptionAvailable() {
    try { return safeStorage.isEncryptionAvailable(); } catch { return false; }
  }

  function readCredential() {
    try {
      if (!fs.existsSync(file)) return null;
      const raw = fs.readFileSync(file, 'utf8');
      if (!raw) return null;
      let json = raw;
      if (raw.startsWith('SAFE1:')) {
        if (!encryptionAvailable()) throw new Error('OS-backed encryption is unavailable.');
        json = safeStorage.decryptString(Buffer.from(raw.slice(6), 'base64'));
      } else {
        // v0.10.13 deliberately does not accept plaintext credential files.
        return null;
      }
      const parsed = JSON.parse(json);
      if (parsed?.schemaVersion !== 1 || !parsed?.salt || !parsed?.hash) return null;
      return parsed;
    } catch (error) {
      log('ERROR', 'ADMIN', 'Admin credential read failed', { error: error.message || String(error) });
      return null;
    }
  }

  function writeCredential(pin) {
    if (!encryptionAvailable()) throw new Error('OS-backed encryption is required before an Admin PIN can be configured.');
    const salt = crypto.randomBytes(16).toString('base64');
    const hash = crypto.scryptSync(pin, Buffer.from(salt, 'base64'), 32).toString('base64');
    const json = JSON.stringify({ schemaVersion: 1, salt, hash, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    const payload = `SAFE1:${safeStorage.encryptString(json).toString('base64')}`;
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, payload, 'utf8');
    fs.renameSync(tmp, file);
  }

  function configured() { return !!readCredential(); }

  function validPin(pin) { return PIN_RE.test(String(pin || '')); }

  function verifyPin(pin) {
    const credential = readCredential();
    if (!credential) return false;
    const actual = crypto.scryptSync(String(pin), Buffer.from(credential.salt, 'base64'), 32);
    const expected = Buffer.from(credential.hash, 'base64');
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  }

  function clearExpiredSession() {
    if (session && session.expiresAt <= Date.now()) session = null;
  }

  function status() {
    clearExpiredSession();
    const isConfigured = configured();
    return {
      ok: true,
      configured: isConfigured,
      authorized: !!session,
      expiresAt: session?.expiresAt || null,
      encryptionAvailable: encryptionAvailable(),
      lockedOut: lockedUntil > Date.now(),
      lockoutSeconds: Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000))
    };
  }

  function setup(pin, confirmPin) {
    if (configured()) return { ok: false, error: 'Admin PIN is already configured. Unlock the Admin session before changing it.' };
    if (!encryptionAvailable()) return { ok: false, error: 'OS-backed encryption is unavailable. Admin PIN setup requires Windows OS encryption support.' };
    if (!validPin(pin) || String(pin) !== String(confirmPin || '')) return { ok: false, error: 'Admin PIN must be exactly 6 digits and both entries must match.' };
    writeCredential(String(pin));
    failures = 0; lockedUntil = 0;
    log('INFO', 'ADMIN', 'Admin PIN configured');
    return { ok: true, status: status() };
  }

  function unlock(pin) {
    clearExpiredSession();
    if (!configured()) return { ok: false, error: 'Admin PIN is not configured.' };
    if (lockedUntil > Date.now()) return { ok: false, error: `Too many failed attempts. Try again in ${Math.ceil((lockedUntil - Date.now()) / 1000)} seconds.` };
    if (!validPin(pin) || !verifyPin(String(pin))) {
      failures += 1;
      if (failures >= MAX_ATTEMPTS) {
        lockedUntil = Date.now() + LOCKOUT_MS;
        failures = 0;
        log('WARN', 'ADMIN', 'Admin unlock temporarily locked out after repeated failures');
      }
      return { ok: false, error: 'Incorrect Admin PIN.' };
    }
    failures = 0;
    const token = crypto.randomBytes(32).toString('hex');
    session = { token, expiresAt: Date.now() + SESSION_MS };
    log('INFO', 'ADMIN', 'Admin session unlocked', { expiresAt: new Date(session.expiresAt).toISOString() });
    return { ok: true, token, expiresAt: session.expiresAt, status: status() };
  }

  function authorized(token) {
    clearExpiredSession();
    if (!session || typeof token !== 'string') return false;
    const actual = Buffer.from(token);
    const expected = Buffer.from(session.token);
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  }

  function requireAdmin(token) {
    if (!authorized(token)) return { ok: false, error: 'Admin authorization required. Unlock the Admin session first.', code: 'ADMIN_REQUIRED' };
    return { ok: true };
  }

  function lock(token) {
    if (session && (!token || token === session.token)) session = null;
    log('INFO', 'ADMIN', 'Admin session locked');
    return { ok: true, status: status() };
  }

  function changePin(token, pin, confirmPin) {
    const auth = requireAdmin(token);
    if (!auth.ok) return auth;
    if (!encryptionAvailable()) return { ok: false, error: 'OS-backed encryption is unavailable.' };
    if (!validPin(pin) || String(pin) !== String(confirmPin || '')) return { ok: false, error: 'New Admin PIN must be exactly 6 digits and both entries must match.' };
    writeCredential(String(pin));
    const oldToken = session.token;
    const newToken = crypto.randomBytes(32).toString('hex');
    session = { token: newToken, expiresAt: Date.now() + SESSION_MS };
    log('INFO', 'ADMIN', 'Admin PIN changed');
    return { ok: true, token: newToken, expiresAt: session.expiresAt, previousTokenReplaced: oldToken !== newToken, status: status() };
  }

  return { file, getStatus: status, setup, unlock, requireAdmin, lock, changePin };
}

module.exports = { createAdminStore, PIN_RE, MAX_ATTEMPTS, LOCKOUT_MS, SESSION_MS };

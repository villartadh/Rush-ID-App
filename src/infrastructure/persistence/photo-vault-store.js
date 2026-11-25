const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function createPhotoVaultStore({ app, safeStorage, log }) {
  const root = path.join(app.getPath('userData'), 'photo-vault');
  const keyFile = path.join(root, 'vault-key.dat');
  fs.mkdirSync(root, { recursive: true });

  function getKey() {
    if (!safeStorage.isEncryptionAvailable()) return null;
    if (fs.existsSync(keyFile)) {
      try { return safeStorage.decryptString(Buffer.from(fs.readFileSync(keyFile, 'utf8').slice(6), 'base64')); } catch {}
    }
    const key = crypto.randomBytes(32).toString('base64');
    const wrapped = `SAFE1:${safeStorage.encryptString(key).toString('base64')}`;
    fs.writeFileSync(keyFile, wrapped, { mode: 0o600 });
    return key;
  }

  function encrypt(buffer) {
    const keyText = getKey();
    if (!keyText) throw new Error('OS-backed encryption is unavailable; photo retention is disabled for safety.');
    const key = Buffer.from(keyText, 'base64');
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const ciphertext = Buffer.concat([cipher.update(buffer), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([Buffer.from('RIV1'), iv, tag, ciphertext]);
  }

  function decrypt(payload) {
    const keyText = getKey();
    if (!keyText) throw new Error('OS-backed encryption is unavailable.');
    const key = Buffer.from(keyText, 'base64');
    if (payload.subarray(0,4).toString() !== 'RIV1') throw new Error('Invalid photo vault record.');
    const iv = payload.subarray(4,16); const tag = payload.subarray(16,32); const ciphertext = payload.subarray(32);
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv); decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  }

  function fileFor(jobId, kind) { return path.join(root, `${String(jobId).replace(/[^a-zA-Z0-9_-]/g, '_')}.${kind}.bin`); }

  return {
    available() { return safeStorage.isEncryptionAvailable(); },
    save(jobId, kind, buffer) {
      if (!safeStorage.isEncryptionAvailable()) return { ok:false, stored:false, reason:'OS-backed encryption unavailable' };
      const target = fileFor(jobId, kind), tmp = `${target}.tmp`;
      fs.writeFileSync(tmp, encrypt(Buffer.from(buffer)), { mode: 0o600 }); fs.renameSync(tmp, target);
      log('INFO','PHOTO_VAULT','Encrypted photo asset stored',{jobId,kind,bytes:buffer.length});
      return {ok:true,stored:true,kind};
    },
    read(jobId, kind) {
      const target = fileFor(jobId, kind); if (!fs.existsSync(target)) return {ok:false,found:false};
      const data = decrypt(fs.readFileSync(target)); return {ok:true,found:true,data:data.toString('base64')};
    },
    delete(jobId) {
      let removed=0; for (const kind of ['source','processed']) { const f=fileFor(jobId,kind); if(fs.existsSync(f)){fs.rmSync(f,{force:true}); removed++;} }
      return {ok:true,removed};
    },
    info(jobId) { return {ok:true,available:this.available(), source:fs.existsSync(fileFor(jobId,'source')), processed:fs.existsSync(fileFor(jobId,'processed'))}; }
  };
}
module.exports = { createPhotoVaultStore };

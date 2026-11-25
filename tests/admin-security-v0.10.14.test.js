const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { createAdminStore } = require('../src/admin-store.js');
const pkg = require('../package.json');
function assert(c, m) { if (!c) throw new Error(m); }
assert(!!pkg.version, 'package version must be present');

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-admin-'));
const safeStorage = {
  isEncryptionAvailable: () => true,
  encryptString: value => Buffer.from(value, 'utf8'),
  decryptString: buffer => buffer.toString('utf8')
};
const logs = [];
const app = { getPath: () => temp };
const store = createAdminStore({ app, safeStorage, log: (...args) => logs.push(args) });

let status = store.getStatus();
assert(!status.configured && !status.authorized, 'admin should start unconfigured');
assert(store.setup('12345', '12345').ok === false, 'short PIN must be rejected');
assert(store.setup('123456', '123457').ok === false, 'mismatched PIN must be rejected');
const setup = store.setup('123456', '123456');
assert(setup.ok, 'valid PIN setup failed');
assert(fs.readFileSync(path.join(temp, 'data', 'admin-security.dat'), 'utf8').startsWith('SAFE1:'), 'credential must be OS-encrypted');
assert(store.unlock('000000').ok === false, 'wrong PIN must fail');
const unlocked = store.unlock('123456');
assert(unlocked.ok && unlocked.token, 'correct PIN must unlock');
assert(store.requireAdmin(unlocked.token).ok, 'valid token must authorize');
assert(store.requireAdmin('bad-token').code === 'ADMIN_REQUIRED', 'invalid token must be rejected');
const changed = store.changePin(unlocked.token, '654321', '654321');
assert(changed.ok && changed.token !== unlocked.token, 'PIN change must rotate the admin token');
assert(store.requireAdmin(unlocked.token).ok === false, 'old token must be invalid after PIN change');
assert(store.requireAdmin(changed.token).ok, 'new token must authorize');
store.lock(changed.token);
assert(store.getStatus().authorized === false, 'lock must clear authorization');
fs.rmSync(temp, { recursive: true, force: true });
console.log('PASS: v0.10.18 Administrator PIN security contract');

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const pkg = require('../package.json');
assert.ok(pkg.version);
const { createAdminStore } = require('../src/admin-store.js');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-admin-lifecycle-'));
const app = { getPath(name) { assert.strictEqual(name, 'userData'); return tmp; } };
const safeStorage = {
  isEncryptionAvailable() { return true; },
  encryptString(s) { return Buffer.from(s, 'utf8'); },
  decryptString(b) { return Buffer.from(b).toString('utf8'); }
};
const logs = [];
const store = createAdminStore({ app, safeStorage, log: (...args) => logs.push(args) });

assert(store.setup('123456', '123456').ok, 'initial PIN setup must succeed');
const first = store.unlock('123456');
assert(first.ok && first.token, 'first unlock must succeed');
assert(store.requireAdmin(first.token).ok, 'first token must authorize');

const locked = store.lock(first.token);
assert(locked.ok && locked.status.authorized === false, 'manual lock must invalidate the active session');
assert(locked.status.configured === true, 'manual lock must preserve configured PIN');

const second = store.unlock('123456');
assert(second.ok && second.token, 'unlock after manual lock must succeed');
assert.notStrictEqual(second.token, first.token, 're-unlock must create a new session token');
assert(store.requireAdmin(first.token).ok === false, 'old token must remain invalid after re-unlock');
assert(store.requireAdmin(second.token).ok, 'new token must authorize');

const lockedAgain = store.lock(second.token);
assert(lockedAgain.status.configured === true && lockedAgain.status.authorized === false, 'second manual lock must preserve PIN configuration');
const third = store.unlock('123456');
assert(third.ok && third.token, 'multiple lock/unlock cycles must work');

console.log('PASS: v0.10.18 Admin lock/unlock lifecycle');

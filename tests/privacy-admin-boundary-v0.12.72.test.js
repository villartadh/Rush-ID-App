const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const pkg = require('../package.json');
const main = fs.readFileSync(path.join(root, 'src', 'main.js'), 'utf8');
const application = fs.readFileSync(path.join(root, 'src', 'application', 'RushIdApplication.js'), 'utf8');
const preload = fs.readFileSync(path.join(root, 'src', 'preload.js'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');

assert(Number(pkg.version.split('.')[2]) >= 72, `v0.12.72-or-newer package version expected; found ${pkg.version}`);
assert.match(application, /PrivacyOperationsService/);
assert.match(application, /this\.privacyOperations = new PrivacyOperationsService/);
for (const handler of [
  /history-delete"[^\n]+privacyOperations\.deleteJob/,
  /privacy-save"[^\n]+privacyOperations\.saveSettings/,
  /history-retention-cleanup"[^\n]+privacyOperations\.runRetentionCleanup/,
  /history-export"[^\n]+privacyOperations\.exportJob/,
  /photo-vault-delete"[^\n]+privacyOperations\.deletePhotoAssets/
]) assert.match(main, handler, `main IPC boundary is not delegating through PrivacyOperationsService: ${handler}`);
assert.match(main, /privacyOperations\.runAutomaticRetentionCleanup\(\)/);
assert.doesNotMatch(main, /const cutoff = Date\.now\(\) - days \* 24 \* 60 \* 60 \* 1000/);
assert.doesNotMatch(main, /fs\.writeFileSync\(path\.join\(target, "job\.json"\)/);

for (const token of ['getPrivacySettings','savePrivacySettings','runRetentionCleanup','exportJobData','deleteJobHistory']) {
  assert(preload.includes(token), `preload API changed unexpectedly: ${token}`);
}
for (const token of ['savePrivacyPolicy','runRetentionCleanup','data-delete-job','data-export-job']) {
  assert(renderer.includes(token), `renderer workflow changed unexpectedly: ${token}`);
}

console.log('PASS: v0.12.72 main-process privacy/admin IPC is thin and delegates policy to a testable application service while renderer/preload contracts remain stable');

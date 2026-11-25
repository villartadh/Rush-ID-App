const assert=require('assert');
const fs=require('fs');
const path=require('path');
const R=path.resolve(__dirname,'..');
const reg=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/registry-v0.12.119.json'),'utf8'));
const files=(reg.commands||[]).map(c=>c.testFile);
for(const stale of [
  'tests/history-reprint-operator-separation-v0.12.117.test.js',
  'tests/settings-admin-hierarchy-v0.12.117.test.js',
  'tests/history-reprint-operator-separation-v0.12.118.test.js',
  'tests/settings-admin-hierarchy-v0.12.118.test.js'
]) assert(!files.includes(stale),`live One-Click registry must not use release-version-pinned behavior test ${stale}`);
for(const required of ['tests/live-history-reprint-behavior.test.js','tests/live-settings-admin-behavior.test.js']) assert(files.includes(required),`missing version-independent live behavior test ${required}`);
for(const required of ['tests/live-history-reprint-behavior.test.js','tests/live-settings-admin-behavior.test.js']){
  const src=fs.readFileSync(path.join(R,required),'utf8');
  assert(!/pkg\.version|releaseTitle|require\(path\.join\(R,'package\.json'\)\)/.test(src),`${required} must remain package-version independent`);
  assert(!/0\.12\.11[789]/.test(src),`${required} contains a release-version pin`);
}
assert.strictEqual(reg.acceptedBaseline,'0.12.116');
console.log('PASS REG-119-001: live History/Reprint and Settings/Admin behavior tests are version-independent; release identity remains covered by dedicated metadata tests.');

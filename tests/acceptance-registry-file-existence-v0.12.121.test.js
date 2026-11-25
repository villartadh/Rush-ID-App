const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');const reg=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/registry-v0.12.121.json'),'utf8'));
assert.strictEqual(reg.release,'0.12.121');assert.strictEqual(reg.acceptedBaseline,'0.12.119');
for(const id of ['REG-119-001','STATUS-120-001','SCALE-120-001','AUTOACT-121-001','BASELINE-121-001','PKG-121-001']) assert(reg.requiredTestIds.includes(id),`missing required ID ${id}`);
const missing=[];for(const c of reg.commands||[]){assert(c.label&&c.testFile);if(!fs.existsSync(path.join(R,c.testFile)))missing.push(c.testFile);}assert.deepStrictEqual(missing,[]);
const files=(reg.commands||[]).map(c=>c.testFile);assert(!files.includes('tests/baseline-promotion-sync-v0.12.119.test.js'));assert(!files.includes('tests/scoped-production-protection-v0.12.119.test.js'));
assert(files.includes('tests/playwright-assert-hidden-action-v0.12.121.test.js'));assert(files.includes('tests/baseline-promotion-sync-v0.12.121.test.js'));
console.log(`PASS PKG-121-001: all ${reg.commands.length} live Automatic Gate test files exist and the hidden-state harness repair is registered.`);

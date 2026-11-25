const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');const reg=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/registry-v0.13.0.json'),'utf8'));
assert.strictEqual(reg.release,'0.13.0');assert.strictEqual(reg.acceptedBaseline,'0.12.121');
for(const id of ['AIQUAL-130-001','AIQUAL-130-002','SCALE-130-001','BASELINE-130-001','PKG-130-001']) assert(reg.requiredTestIds.includes(id),`missing ${id}`);
for(const command of reg.commands){const f=path.join(R,command.testFile);assert(fs.existsSync(f),`missing registry testFile ${command.testFile}`);}
assert.strictEqual(new Set(reg.commands.map(x=>x.testFile)).size,reg.commands.length,'duplicate registry test files are not allowed');
console.log(`PASS PKG-130-001: all ${reg.commands.length} v0.13.0 registry command files exist and the five Advanced AI Phase 1 IDs are registered.`);

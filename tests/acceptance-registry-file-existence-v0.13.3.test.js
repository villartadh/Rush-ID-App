const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');const reg=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/registry-v0.13.3.json'),'utf8'));
assert.strictEqual(reg.release,'0.13.3');assert.strictEqual(reg.acceptedBaseline,'0.12.121');
for(const id of ['AIQUAL-130-001','AIQUAL-130-002','SCALE-130-001','REG-131-001','PRINTSTAT-132-001','HARNESS-133-001','BASELINE-133-001','PKG-133-001']) assert(reg.requiredTestIds.includes(id),`missing ${id}`);
for(const c of reg.commands) assert(fs.existsSync(path.join(R,c.testFile)),`missing ${c.testFile}`);
assert.strictEqual(new Set(reg.commands.map(x=>x.testFile)).size,reg.commands.length);
console.log(`PASS PKG-133-001: all ${reg.commands.length} v0.13.3 registry command files exist.`);

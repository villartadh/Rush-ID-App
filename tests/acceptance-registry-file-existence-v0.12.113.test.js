const assert=require('assert');const fs=require('fs');const path=require('path');
const R=path.resolve(__dirname,'..');const reg=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/registry-v0.12.113.json'),'utf8'));
assert.strictEqual(reg.release,'0.12.113');assert(reg.requiredTestIds.includes('PKG-113-001'));assert(reg.requiredTestIds.includes('SCALE-113-001'));const missing=[];
for(const command of reg.commands||[]){assert(command.label&&command.testFile,'registry commands require label + testFile');if(!fs.existsSync(path.join(R,command.testFile)))missing.push(command.testFile);}
assert.deepStrictEqual(missing,[],`Automatic Gate registry references missing test files: ${missing.join(', ')}`);console.log(`PASS PKG-113-001: all ${reg.commands.length} Automatic Gate registry testFile entries exist in the packaged source tree.`);

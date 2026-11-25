const assert=require('assert'); const fs=require('fs'); const path=require('path'); const ROOT=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/ldc/protected-baseline-v0.12.93.json'),'utf8'));
assert.strictEqual(manifest.acceptedBaseline,'0.12.93'); assert.strictEqual(manifest.fileCount,63); assert.strictEqual(manifest.allowedChanges.length,1); assert.strictEqual(manifest.allowedChanges[0].path,'src/layout/layout-engine.js');
console.log('PASS historical v0.12.94 production-protection record: accepted v0.12.93 63-file baseline plus one authorized Layout Engine change remains archived; live protection belongs to the current release.');

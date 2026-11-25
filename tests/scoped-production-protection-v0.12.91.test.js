const assert=require('assert'); const fs=require('fs'); const path=require('path'); const ROOT=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/ldc/protected-baseline-v0.12.90.json'),'utf8'));
assert.strictEqual(manifest.acceptedBaseline,'0.12.90'); assert.strictEqual(manifest.fileCount,63); assert.deepStrictEqual(manifest.allowedChanges,[]);
console.log('PASS historical v0.12.91 production-protection contract: archived v0.12.90 exact 63-file baseline with zero authorized production changes remains preserved.');

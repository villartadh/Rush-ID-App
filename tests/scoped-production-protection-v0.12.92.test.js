const assert=require('assert'); const fs=require('fs'); const path=require('path'); const ROOT=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/ldc/protected-baseline-v0.12.91.json'),'utf8'));
assert.strictEqual(manifest.acceptedBaseline,'0.12.91'); assert.strictEqual(manifest.fileCount,63); assert.deepStrictEqual(manifest.allowedChanges,[]);
for(const rel of ['src/layout/layout-engine.js','src/printing/print-engine.js','src/renderer.js']){ const item=manifest.files.find(x=>x.path===rel); assert(item && /^[a-f0-9]{64}$/.test(item.sha256),`historical v0.12.91 manifest missing hash for ${rel}`); }
console.log('PASS v0.12.92 historical production protection: exact accepted v0.12.91 63-file baseline with zero authorized changes remains archived; live verification belongs to v0.12.94.');

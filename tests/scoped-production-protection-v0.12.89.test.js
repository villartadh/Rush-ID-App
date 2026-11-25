const assert=require('assert'); const fs=require('fs'); const path=require('path'); const ROOT=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/ldc/protected-baseline-v0.12.84.json'),'utf8'));
assert.strictEqual(manifest.acceptedBaseline,'0.12.84'); assert.strictEqual(manifest.fileCount,63); assert.deepStrictEqual(manifest.allowedChanges.map(x=>x.path).sort(),['src/diagnostics/monitor.js','src/renderer.js','src/ui.css'].sort());
for(const rel of ['src/layout/layout-engine.js','src/printing/print-engine.js']){ const item=manifest.files.find(x=>x.path===rel); assert(item && /^[a-f0-9]{64}$/.test(item.sha256),`historical v0.12.84 manifest missing hash for ${rel}`); }
console.log('PASS v0.12.89 historical production-protection record: accepted v0.12.84 and exactly three operator-UI authorized paths remain archived; live source protection belongs to the current release.');

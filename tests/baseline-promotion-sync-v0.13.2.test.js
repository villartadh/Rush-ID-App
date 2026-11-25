const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
const b=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/protected-baseline-v0.12.121.json'),'utf8'));
const a=fs.readFileSync(path.join(R,'docs/acceptance/ACCEPTANCE-RECORD-v0.12.121.md'),'utf8');
const {loadProtectedManifest}=require(path.join(R,'tools/ldc/lib/protected-contracts.js'));
assert.strictEqual(b.acceptedBaseline,'0.12.121');assert.strictEqual(b.fileCount,63);assert.strictEqual(loadProtectedManifest().acceptedBaseline,'0.12.121');
assert.deepStrictEqual(b.allowedChanges.map(x=>x.path).sort(),['src/diagnostics/monitor.js','src/index.html','src/photo/photo-quality-inspector.js','src/preload.js','src/renderer.js','src/services/RendererComputeService.js','src/ui.css']);
for(const x of ['ACCEPTED / IMMUTABLE','85 / 85','41 / 41','100% / 125% / 150% PASS']) assert(a.includes(x));
console.log('PASS BASELINE-131-001: accepted v0.12.121 is authoritative and v0.13.2 authorizes only the six AI Phase 1 integration paths plus Diagnostic Monitor print-status coherence.');

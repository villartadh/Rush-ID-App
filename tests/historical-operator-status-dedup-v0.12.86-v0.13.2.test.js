const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
const archived=fs.readFileSync(path.join(R,'tests/operator-status-deduplication-v0.12.86.test.js'),'utf8');
const current=fs.readFileSync(path.join(R,'tests/print-operator-status-coherence-v0.13.2.test.js'),'utf8');
assert(archived.includes('later transition back to preparing must remain visible'),'archived v0.12.86 preparing-transition contract must remain immutable evidence');
assert(current.includes('raster telemetry cannot overwrite authoritative print Ready state'),'current v0.13.2 coherence contract must explicitly supersede generic PRINT preparation for raster telemetry');
assert(fs.existsSync(path.join(R,'docs/releases/v0.12.86/RELEASE-DOSSIER-v0.12.86.md')) || fs.existsSync(path.join(R,'docs/releases/v0.12.86/RELEASE-DOSSIER-v0.12.86.pdf')),'archived v0.12.86 release dossier must remain available');
console.log('PASS HIST-086-132: v0.12.86 generic PRINT-transition behavior remains archived evidence while v0.13.2 intentionally supersedes raster telemetry classification after real-photo UAT.');

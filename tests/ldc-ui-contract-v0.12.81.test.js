const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'tools/ldc/index.html'), 'utf8');
const renderer = fs.readFileSync(path.join(ROOT, 'tools/ldc/renderer.js'), 'utf8');
const main = fs.readFileSync(path.join(ROOT, 'tools/ldc/main.cjs'), 'utf8');
const historicalRelease = fs.readFileSync(path.join(ROOT, 'docs/releases/v0.12.81/legacy-records/RELEASE-NOTES-v0.12.81.md'), 'utf8');
assert(html.includes('Run One-Click Automatic Test'));
assert(html.includes('Print-to-PDF proof'));
assert(renderer.includes("setText('printPdfResult'"));
assert(renderer.includes('runGate(false, true)'));
assert(/accepted.*v0\.12\.80|v0\.12\.80.*accepted/i.test(historicalRelease));
assert(main.includes('OPERATOR') || html.includes('OPERATOR STATUS')); // current LDC preserves the surface; live baseline may advance
assert(historicalRelease.includes('Evidence Status Reconciliation + Operator-Friendly Diagnostics')); // immutable v0.12.81 identity
assert(html.includes('OPERATOR STATUS')); // current LDC still preserves the operator-friendly surface introduced by v0.12.81
assert(!html.includes('<pre id="monitor"')); // raw engineering monitor remains hidden from everyday operators
assert(/physical Epson[\/+]USB-camera|physical Epson\/USB-camera|physical Epson and USB-camera/i.test(historicalRelease)); // immutable deferred hardware scope
console.log('PASS v0.12.81 historical LDC UI contract: its v0.12.80-era identity remains documented while the current LDC preserves operator-friendly diagnostics as later accepted baselines advance.');

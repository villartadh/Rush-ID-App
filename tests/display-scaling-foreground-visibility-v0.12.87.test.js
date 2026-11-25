const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

// v0.12.87 is historical evidence. Its foreground-visible acceptance method must
// remain auditable, but it must not constrain the live scaling gate after later
// releases adopt a different, explicitly regression-protected native evidence path.
const dossier = read('docs/releases/v0.12.87/RELEASE-DOSSIER-v0.12.87.md');
const foregroundPs = read('tools/ldc/foreground-window.ps1');
const verifier = read('tools/ldc/lib/foreground-verifier.js');
const settingsPs = read('tools/ldc/display-scale-uia.ps1');
const { nativeHandleHex, parseResult } = require(path.join(ROOT, 'tools/ldc/lib/foreground-verifier.js'));

assert(dossier.includes('GetForegroundWindow') || dossier.includes('exact native HWND'), 'archived dossier must retain the exact-HWND foreground methodology');
assert(dossier.includes('screenshot-only evidence cannot pass') || dossier.includes('screenshot-only proof'), 'archived dossier must retain the screenshot-only prohibition');
assert(dossier.includes('LDC foreground proof'), 'archived dossier must retain LDC foreground proof requirement');
assert(dossier.includes('Rush ID Maker foreground proof'), 'archived dossier must retain app foreground proof requirement');
assert(dossier.includes('foreground-visible'), 'archived dossier must preserve the historical foreground-visible acceptance framing');

// Preserve the historical helper as auditable compatibility evidence even though
// the current scaling acceptance path may use a later Windows-native adapter.
assert(foregroundPs.includes('GetForegroundWindow'), 'historical foreground helper must still query Windows foreground HWND');
assert(foregroundPs.includes('SetForegroundWindow'), 'historical foreground helper must still request exact-HWND foreground');
assert(foregroundPs.includes("'FOREGROUND_VERIFIED'"), 'historical helper must retain explicit PASS status');
assert(foregroundPs.includes("'FOREGROUND_VERIFY_FAILED'"), 'historical helper must retain explicit FAIL status');
assert(settingsPs.includes('Yield-SettingsAutomationRoot'), 'historical Settings yielding helper must remain available');
assert.strictEqual(nativeHandleHex(Buffer.from([0x78,0x56,0x34,0x12,0,0,0,0])), '0x12345678');
assert.deepStrictEqual(parseResult('noise\n{"ok":true,"status":"FOREGROUND_VERIFIED"}\n'), {ok:true,status:'FOREGROUND_VERIFIED'});

console.log('PASS v0.12.87 historical foreground-visible scaling contract remains archived and auditable without constraining the live scaling evidence architecture.');

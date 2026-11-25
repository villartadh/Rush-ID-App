const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

const ps = read('tools/ldc/foreground-window.ps1');
const verifier = read('tools/ldc/lib/foreground-verifier.js');
const settings = read('tools/ldc/display-scale-uia.ps1');
const dossier = read('docs/releases/v0.12.90/RELEASE-DOSSIER-v0.12.90.md');

// Preserve v0.12.90's native foreground helper and archived methodology as
// historical evidence. Later releases may replace foreground ownership as the
// live screenshot acceptance prerequisite when that replacement has its own gate.
assert(ps.includes("[ValidateSet('Get','Verify','Focus')]"), 'historical foreground helper must retain observe-only Verify action');
assert(ps.includes("if ($Action -eq 'Verify')"), 'historical Verify action must compare exact HWND');
assert(ps.includes("'FOREGROUND_VERIFIED'"));
assert(ps.includes("'FOREGROUND_VERIFY_FAILED'"));
assert(!/\[uint32\]\$pid\b/i.test(ps), 'PowerShell automatic $PID must never be reused as writable storage');
assert(ps.includes('[uint32]$windowProcessId = 0'));
assert(verifier.includes('verifyForegroundHandle'), 'historical Node verifier must remain available');
assert(verifier.includes('Math.max(15000, verificationTimeoutMs + 12000)'), 'historical startup/Add-Type minimum must remain protected');
assert(verifier.includes("invoke('Verify'"), 'observe-only verification must retain Verify action');
assert(settings.includes('RushSettingsWindowNative'), 'Settings controller must retain native window-yield fallback');
assert(settings.includes('ShowWindowAsync($hwnd, 6)'), 'Settings fallback must still minimize exact UIA native HWND');
assert(!settings.includes('SPI_SETFOREGROUNDLOCKTIMEOUT'), 'gate must not modify user foreground-lock timeout');
assert(dossier.includes('owner-focus') || dossier.includes('foreground'), 'archived v0.12.90 dossier must preserve its foreground runtime methodology');
console.log('PASS historical v0.12.90 foreground runtime remains archived/auditable without constraining the live v0.12.106 WGC acceptance path.');

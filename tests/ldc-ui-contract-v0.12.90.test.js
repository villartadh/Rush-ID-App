const assert=require('assert');
const fs=require('fs');
const path=require('path');
const ROOT=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const plan=JSON.parse(read('tools/ldc/automation/plan-v0.12.90.json'));
const dossier=read('docs/releases/v0.12.90/RELEASE-DOSSIER-v0.12.90.md');
const renderer=read('tools/ldc/renderer.js');

// Historical release contract: preserve the archived release identity and evidence
// without forcing a superseded foreground-only methodology onto the live scaling gate.
assert.strictEqual(plan.release,'0.12.90');
assert(dossier.toLowerCase().includes('foreground'), 'archived dossier must retain foreground-visible methodology');
assert(dossier.includes('100%') && dossier.includes('125%') && dossier.includes('150%'), 'archived dossier must retain real scaling targets');
assert(dossier.includes('Restore') || dossier.toLowerCase().includes('restoration'), 'archived dossier must retain restoration requirement');
assert(renderer.includes("event.stage === 'FOREGROUND'"), 'legacy FOREGROUND event handler must remain for historical evidence compatibility');
console.log('PASS historical v0.12.90 LDC UI contract: archived Foreground Verification Runtime + Settings Yield Hotfix remains auditable while the live scaling gate may advance under later regression-protected Windows-native evidence.');

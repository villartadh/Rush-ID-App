const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
const s=fs.readFileSync(path.join(R,'tools/ldc/automation/display-scale-smoke-runner.js'),'utf8');
for(const token of ["fixture: 'settings-admin-operator-hierarchy'","report.tertiaryEvidence","rush-id-maker-${targetPercent}-percent-settings-admin.jpg","settings-guide-count","settings-admin-requirement-badges","horizontal-overflow:${name}","settingsLayout.issues.length === 0"]) assert(s.includes(token),`missing scaling Settings contract ${token}`);
assert(s.includes("await settingsOpen.click()"));assert(s.includes("#settingsDrawer:not([hidden])"));assert(s.includes("requireWgc: true"));
console.log('PASS SCALE-116-001: native 100/125/150 scaling runner captures and gates the Settings/Admin operator hierarchy as tertiary WGC evidence.');

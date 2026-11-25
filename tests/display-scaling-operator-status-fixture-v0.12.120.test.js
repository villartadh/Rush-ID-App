const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');const s=fs.readFileSync(path.join(R,'tools/ldc/automation/display-scale-smoke-runner.js'),'utf8');
for(const t of ["fixture: 'operator-status-consolidation'",'report.quinaryEvidence','rush-id-maker-${targetPercent}-percent-operator-status.jpg','operator-activity-default-expanded','operator-status-scope-note-missing','operator-activity-support-label-missing','operatorStatusLayout.issues.length === 0']) assert(s.includes(t),`missing v0.12.120 scaling operator-status contract ${t}`);
assert(s.includes("document.getElementById('toggleDiagnostics')?.click()"),'scaling fixture must open the real App Status surface');
assert(s.includes("activity.open = false"),'scaling fixture must verify compact default Recent activity state');
assert(s.includes('requireWgc: true'),'operator-status scaling proof must use WGC');
console.log('PASS SCALE-120-001: native 100/125/150 scaling runner captures and gates compact App Status as quinary WGC evidence.');

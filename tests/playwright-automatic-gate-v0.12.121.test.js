const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');const plan=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/plan-v0.12.121.json'),'utf8'));const runner=fs.readFileSync(path.join(R,'tools/ldc/automation/playwright-electron-runner.js'),'utf8');
assert(plan.steps.some(x=>x.id==='AUTO-RPR-001'&&x.action==='historyReprintRegression'));assert(plan.steps.some(x=>x.id==='AUTO-PDF-001'&&x.action==='printPdfRegression'));
for(const id of ['AUTO-014D','AUTO-014E','AUTO-014F','AUTO-014G','AUTO-014H','AUTO-014I']) assert(plan.steps.some(x=>x.id===id),`missing ${id}`);
assert(plan.steps.some(x=>x.id==='AUTO-014F'&&x.action==='assertHidden'&&x.selector==='#diagnosticConsole'));assert(runner.includes("case 'assertHidden'"));
assert(plan.steps.some(x=>x.id==='AUTO-014G'&&x.action==='clickAssertVisible'&&x.target==='#diagnosticConsole'));
assert(plan.postconditions.some(x=>/right-side workflow rail/i.test(x)));assert(plan.postconditions.some(x=>/Recent activity is collapsed by default/i.test(x)));assert(plan.postconditions.some(x=>/accepted baseline v0\.12\.119/i.test(x)));
console.log('PASS v0.12.121 One-Click gate validates supported hidden-state App Status while preserving History/Reprint, Settings/Admin and PDF contracts.');

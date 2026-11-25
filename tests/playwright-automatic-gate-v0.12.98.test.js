const assert=require('assert');const fs=require('fs');const path=require('path');
const R=path.resolve(__dirname,'..');
const runner=fs.readFileSync(path.join(R,'tools/ldc/automation/playwright-electron-runner.js'),'utf8');
const plan=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/plan-v0.12.98.json'),'utf8'));
for(const token of ['runHistoryReprintRegression','historyReprintRegression','sourceUnchanged','sourcePhotoUnchanged','activeSourceJobId','Reprint of ${sourceJobId}','cannot be reprinted']) assert(runner.includes(token),`runner missing ${token}`);
assert(runner.includes('RUSH_ID_AUTOMATION_USER_DATA')&&runner.includes('sandboxUserData'));
assert(plan.steps.some(x=>x.id==='AUTO-RPR-001'&&x.action==='historyReprintRegression'));
assert(plan.steps.some(x=>x.id==='AUTO-PDF-001'&&x.action==='printPdfRegression'));
console.log('PASS v0.12.98 Playwright Automatic Test Gate includes isolated History/Reprint journey + PDF proof.');

const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
const runner=fs.readFileSync(path.join(R,'tools/ldc/automation/playwright-electron-runner.js'),'utf8');const plan=JSON.parse(fs.readFileSync(path.join(R,'tools/ldc/automation/plan-v0.12.121.json'),'utf8'));
assert(runner.includes("case 'assertHidden': await loc.waitFor({ state: 'hidden', timeout: 7000 }); break;"),'runner must implement standalone assertHidden');
const step=plan.steps.find(x=>x.id==='AUTO-014F');assert(step);assert.strictEqual(step.action,'assertHidden');assert.strictEqual(step.selector,'#diagnosticConsole');
for(const a of ['assertVisible','assertHidden','assertText','assertTextContains','assertTextNotContainsAny','clickAssertAttribute','clickAssertVisible','clickAssertHidden','assertAttribute','screenshot','pressAssertHidden','assertFocused','resizeAssertNoOverflow','resize','printPdfRegression','historyReprintRegression']) assert(runner.includes(`case '${a}'`),`runner missing plan action ${a}`);
console.log('PASS AUTOACT-121-001: Playwright/Electron runner explicitly supports the v0.12.121 standalone assertHidden plan action.');

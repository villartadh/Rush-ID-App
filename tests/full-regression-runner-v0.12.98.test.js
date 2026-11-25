const assert=require('assert');const fs=require('fs');const path=require('path');const R=path.resolve(__dirname,'..');
const runner=fs.readFileSync(path.join(R,'tools/full-regression-v0.12.98.js'),'utf8');const pkg=JSON.parse(fs.readFileSync(path.join(R,'package.json'),'utf8'));
assert(runner.includes("pkg.scripts.test"));assert(runner.includes("matchAll(/npm\\s+run"));assert(runner.includes("spawnSync(command"));assert(runner.includes("3 * 60 * 1000"));
const names=[...pkg.scripts.test.matchAll(/npm\s+run\s+([^\s&]+)/g)].map(m=>m[1]);
assert(names.includes('test:v0.12.98'));
console.log('PASS historical v0.12.98 direct full-regression runner preserved in current suite.');

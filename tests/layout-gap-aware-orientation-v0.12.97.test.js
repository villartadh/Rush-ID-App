const assert=require('assert');
const fs=require('fs');const path=require('path');
const {packPackage}=require('../src/layout/layout-engine');
const items=[{width:1.25,height:1.5,quantity:7,orientationMode:'auto'}];
const options={margin:0.10,gap:0.05,autoRotate:true};
const layout=packPackage(items,options);const replay=packPackage(items,options);
assert.deepStrictEqual(replay,layout,'layout must remain deterministic');
assert.strictEqual(layout.totalPhotos,7);assert.strictEqual(layout.impossible.length,0);assert.strictEqual(layout.sheets.length,1,'gap-aware Smart orientation should fit 7 copies on one 4x6 sheet');
assert.strictEqual(layout.rotatedPhotos,0,'gap-aware capacity should keep the denser unrotated orientation for this fixture');
assert.strictEqual(layout.sheets[0].placed.length,7);
const eps=1e-8, usableW=6-layout.margin*2, usableH=4-layout.margin*2;
for(let i=0;i<layout.sheets[0].placed.length;i++){const a=layout.sheets[0].placed[i];assert(a.x>=-eps&&a.y>=-eps&&a.x+a.w<=usableW+eps&&a.y+a.h<=usableH+eps);for(let j=i+1;j<layout.sheets[0].placed.length;j++){const b=layout.sheets[0].placed[j];const separated=a.x+a.w<=b.x+eps||b.x+b.w<=a.x+eps||a.y+a.h<=b.y+eps||b.y+b.h<=a.y+eps;assert(separated,'placements must not overlap');}}
const src=fs.readFileSync(path.join(__dirname,'..','src/layout/layout-engine.js'),'utf8');
assert.match(src,/function preferredOrientation\(item, usableW, usableH, autoRotate, gap = 0\)/);
assert.match(src,/\(available \+ gap \+ EPS\) \/ \(size \+ gap\)/);
assert.match(src,/preferredOrientation\([\s\S]{0,180}gap[\s\S]{0,40}\);/);
// Existing accepted hardening must remain present.
assert.match(src,/function compareScoreVectors\(a, b\)/);
console.log('PASS v0.12.97 gap-aware Smart orientation hardening: 1.25x1.50 x7 fits one sheet with 0.10 margin / 0.05 gap.');

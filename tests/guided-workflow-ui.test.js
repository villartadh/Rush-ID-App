const fs=require("fs");
const path=require("path");
const root=path.join(__dirname,"..");
const html=fs.readFileSync(path.join(root,"src","index.html"),"utf8");
const renderer=fs.readFileSync(path.join(root,"src","renderer.js"),"utf8");
for(let i=1;i<=4;i++){if(!html.includes(`data-step="${i}"`)) throw new Error(`Workflow step ${i} missing`); if(!html.includes(`data-step-nav="${i}"`)) throw new Error(`Workflow nav ${i} missing`);}
if(html.includes('data-step-nav="5"')) throw new Error('Workflow nav 5 must not exist');
for(const id of ["step1Continue","step2Continue","step3Continue","step4Back","autoProcess","faceCandidate","photoOrientation"]){if(!html.includes(`id="${id}"`)) throw new Error(`Guided workflow control missing: ${id}`);}
for(const term of ["workflow.completed","workflow.current","runAutoProcess","invalidateFrom","Operator mode changed"]){if(!renderer.includes(term)) throw new Error(`Workflow behavior missing: ${term}`);}
console.log("PASS: guided workflow UI contract");

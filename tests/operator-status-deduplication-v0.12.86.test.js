const assert=require('assert');
const fs=require('fs'),path=require('path'),vm=require('vm');
const core=require('../src/diagnostics/core.js');
function element(){return{textContent:'',hidden:false,scrollTop:0,scrollHeight:100,children:[],className:'',setAttribute(k,v){this[k]=v;},replaceChildren(...rows){this.children=rows;},appendChild(c){this.children.push(c);return c;}};}
function run(entries){
  const ids=['diagnosticConsole','monitorCount','toggleDiagnostics','monitorBody','clearDiagnostics','copyDiagnostics','saveDiagnostics','diagnosticPath','monitorStatusTitle','monitorStatusMessage','monitorNextAction'];
  const elements=new Map(ids.map(id=>[id,element()])); elements.get('monitorBody').hidden=true;
  let subscriber; const bridge={subscribe(cb){subscriber=cb;return()=>{};},async snapshot(){return entries;},async log(){return{ok:true};},async copy(){return{ok:true};},async save(){return{ok:true};}};
  const windowObj={DiagnosticCore:core,RushDiagnostics:bridge,addEventListener(){}};
  const ctx={window:windowObj,document:{getElementById:id=>elements.get(id),createElement:element,body:{classList:{toggle(){}}}},console:{log(){},info(){},warn(){},error(){},debug(){}},setTimeout:cb=>queueMicrotask(cb),Date};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/diagnostics/monitor.js'),'utf8'),ctx);
  return new Promise(resolve=>setImmediate(()=>resolve({elements,subscriber})));
}
(async()=>{
  const t='2026-09-29T06:27:';
  const e=(id,sec,category,message,level='INFO')=>core.entry(level,category,message,null,id,t+sec+'Z');
  // core.entry owns timestamp; override it to make display deterministic.
  const items=[
    e('1','04','PRINT','Preparing preview'), e('2','04','PRINT','Preparing preview'),
    e('3','05','PRINT','Print ready'), e('4','06','PRINT','Preparing preview'),
    e('5','12','PACKAGE','Package changed'), e('6','12','PACKAGE','Package changed'), e('7','12','PACKAGE','Package changed'),
    e('8','13','PRINT','Printer warning','WARN'), e('9','13','PRINT','Printer warning','WARN')
  ];
  items.forEach((x,i)=>x.timestamp=`2026-09-29T06:27:${String(4+i).padStart(2,'0')}.000Z`);
  const h=await run(items);
  await new Promise(resolve=>setImmediate(resolve));
  const rows=h.elements.get('diagnosticConsole').children;
  const texts=rows.map(r=>r.children?.map(c=>c.textContent).join(' ')||r.textContent);
  assert.strictEqual(texts.filter(x=>x.includes('Preparing print task')).length,2,'adjacent identical routine PRINT events should coalesce, but a later transition back to preparing must remain visible');
  assert.strictEqual(texts.filter(x=>x.includes('Package updated')).length,1,'three adjacent identical package updates must coalesce to one operator row');
  assert.strictEqual(texts.filter(x=>x.includes('Check the print task')).length,2,'repeated warnings must never be deduplicated');
  const src=fs.readFileSync(path.join(__dirname,'../src/diagnostics/monitor.js'),'utf8');
  assert(src.includes('operatorSignature')); assert(src.includes('routineInfo')); assert(src.includes('MAX_OPERATOR_IDS'));
  console.log('PASS v0.12.86 operator-status deduplication: adjacent identical routine INFO activity is coalesced while transitions and repeated warnings remain visible.');
})().catch(e=>{console.error(e);process.exitCode=1;});

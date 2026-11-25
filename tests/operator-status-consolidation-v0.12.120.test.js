const assert=require('assert');
const fs=require('fs');
const path=require('path');
const vm=require('vm');
const core=require('../src/diagnostics/core.js');
const R=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(R,'src/index.html'),'utf8');
const css=fs.readFileSync(path.join(R,'src/ui.css'),'utf8');
const monitor=fs.readFileSync(path.join(R,'src/diagnostics/monitor.js'),'utf8');

assert(html.includes('class="monitorScopeNote"'),'App Status support-scope note missing');
assert(html.includes('Job progress stays in the right-side workflow panel.'),'job-progress ownership guidance missing');
assert(html.includes('id="operatorActivityDetails" class="monitorActivityDisclosure"'),'Recent activity support disclosure missing');
assert(!/id="operatorActivityDetails"[^>]*\sopen(?:\s|>|=)/.test(html),'Recent activity must be collapsed by default');
assert(html.includes('Support context only'),'support-only activity label missing');
for(const id of ['diagnosticConsole','clearDiagnostics','copyDiagnostics','saveDiagnostics','diagnosticPath','monitorStatusTitle','monitorStatusMessage','monitorNextAction']) assert(html.includes(`id="${id}"`),`existing diagnostics contract ${id} must remain`);
assert(css.includes('body { padding-bottom: 196px; }'),'compact expanded monitor body reservation missing');
assert(css.includes('body.monitorCollapsed { padding-bottom: 48px; }'),'collapsed monitor reservation contract missing');
assert(css.includes('body.monitorActivityExpanded { padding-bottom: 306px; }'),'expanded support activity reservation contract missing');
assert(css.includes('.monitorActivityDisclosure'),'support activity disclosure styling missing');
assert(monitor.includes('function syncMonitorLayoutState()'),'monitor layout-state synchronizer missing');
assert(monitor.includes('classList.toggle("monitorActivityExpanded", !bodyHidden && activityOpen)'),'activity-expanded body state must follow disclosure state');
assert(monitor.includes('operatorActivityDetails.addEventListener("toggle", syncMonitorLayoutState)'),'activity disclosure toggle must synchronize reserved space');
assert(monitor.includes('retained = core.buffer(5000)'),'full sanitized background evidence retention must remain');
assert(monitor.includes('bridge.copy(summaryText())') && monitor.includes('bridge.save(summaryText())'),'plain-language Copy/Save summary contract must remain');

function element(){
  const listeners={};
  return {textContent:'',hidden:false,open:false,scrollTop:0,scrollHeight:100,children:[],className:'',listeners,
    setAttribute(k,v){this[k]=v;},replaceChildren(...rows){this.children=rows;},appendChild(c){this.children.push(c);return c;},
    addEventListener(name,cb){listeners[name]=cb;},dispatch(name){listeners[name]?.();}};
}
const ids=['diagnosticConsole','monitorCount','toggleDiagnostics','monitorBody','clearDiagnostics','copyDiagnostics','saveDiagnostics','diagnosticPath','monitorStatusTitle','monitorStatusMessage','monitorNextAction','operatorActivityDetails'];
const elements=new Map(ids.map(id=>[id,element()]));
elements.get('monitorBody').hidden=true;
const classes=new Set(['monitorCollapsed']);
const classList={toggle(name,force){ if(force===undefined){ if(classes.has(name)) classes.delete(name); else classes.add(name); return classes.has(name); } if(force) classes.add(name); else classes.delete(name); return force; },contains(name){return classes.has(name);}};
let subscriber;
const bridge={subscribe(cb){subscriber=cb;return()=>{};},async snapshot(){return[];},async log(){return{ok:true};},async copy(){return{ok:true};},async save(){return{ok:true};}};
const windowObj={DiagnosticCore:core,RushDiagnostics:bridge,addEventListener(){}};
const ctx={window:windowObj,document:{getElementById:id=>elements.get(id),createElement:element,body:{classList}},console:{log(){},info(){},warn(){},error(){},debug(){}},setTimeout:cb=>queueMicrotask(cb),Date};
vm.runInNewContext(monitor,ctx);
assert(classes.has('monitorCollapsed'),'initial hidden monitor must remain collapsed');
assert(!classes.has('monitorActivityExpanded'),'activity-expanded class must be absent initially');
elements.get('toggleDiagnostics').onclick();
assert.strictEqual(elements.get('monitorBody').hidden,false,'Show status must expose monitor body');
assert(!classes.has('monitorCollapsed'),'expanded monitor must clear collapsed class');
assert(!classes.has('monitorActivityExpanded'),'activity detail stays compact while disclosure is closed');
elements.get('operatorActivityDetails').open=true;
elements.get('operatorActivityDetails').dispatch('toggle');
assert(classes.has('monitorActivityExpanded'),'opening Recent activity must reserve the support-detail space');
elements.get('operatorActivityDetails').open=false;
elements.get('operatorActivityDetails').dispatch('toggle');
assert(!classes.has('monitorActivityExpanded'),'closing Recent activity must return to compact App Status');
console.log('PASS STATUS-120-001: right rail owns normal job progress while App Status keeps recent activity collapsed as support-only context and preserves diagnostics evidence contracts.');

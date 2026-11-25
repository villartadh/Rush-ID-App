const assert = require("assert");
const fs = require("fs"), path = require("path"), vm = require("vm");
const core = require("../src/diagnostics/core.js");

const circular = { pin: "123456", token: "secret", data: "private image" }; circular.self = circular;
assert(!core.clean(circular).includes("123456"));
assert(!core.clean(circular).includes("private image"));
assert(core.clean(circular).includes("circular"));
assert(core.clean(new Error("decode failed")).includes("decode failed"));
assert(core.clean({ n: 1n }).includes("1"));
assert(core.clean("data:image/png;base64," + "a".repeat(200)).includes("redacted"));
assert(core.clean("x".repeat(5000)).length <= 4000);
const ring = core.buffer(3);
for(let i=0;i<5;i++) ring.add(core.entry("SUCCESS","TEST","m"+i,null,String(i)));
assert.deepStrictEqual(ring.entries.map(e=>e.id),["2","3","4"]);
ring.add(ring.entries[0]); assert.equal(ring.entries.length,3);
assert.equal(ring.entries[0].level,"INFO");
assert(/\.\d{3}Z/.test(ring.entries[0].timestamp));
ring.clear();assert.equal(ring.text(),"");

function buildHarness(withBridge = true) {
  const elements = new Map();
  function element() {
    return {
      textContent:"", checked:true, hidden:false, scrollTop:0, scrollHeight:100, children:[], className:"",
      setAttribute(k,v){this[k]=v;},
      replaceChildren(...rows){this.children=rows;},
      appendChild(child){this.children.push(child); return child;}
    };
  }
  for(const id of ["diagnosticConsole","monitorCount","toggleDiagnostics","monitorBody","clearDiagnostics","copyDiagnostics","saveDiagnostics","diagnosticPath","monitorStatusTitle","monitorStatusMessage","monitorNextAction"]) elements.set(id,element());
  elements.get("monitorBody").hidden = true;
  const listeners={}, logs=[], actions={}; let subscriber, seq=0;
  const replay=core.entry("INFO","MAIN","startup",null,"0");
  const bridge={
    subscribe(cb){subscriber=cb;cb(replay);return ()=>{};},
    async snapshot(){return [replay];},
    async log(e){logs.push(e);subscriber?.(core.entry(e.level,e.category,e.message,e.meta,String(++seq)));return {ok:true};},
    async clear(){actions.rawClear=true;return {ok:true};},
    async copy(text){actions.copy=text;return {ok:true};},
    async save(text){actions.save=text;return {ok:true};},
    async openFolder(){actions.opened=true;return {ok:true};}
  };
  const windowObj={DiagnosticCore:core,addEventListener(name,cb){listeners[name]=cb;}};
  if (withBridge) windowObj.RushDiagnostics=bridge;
  const context={
    window:windowObj,
    document:{getElementById:id=>elements.get(id),createElement:element,body:{classList:{toggle(){}}}},
    console:{log(){},info(){},warn(){},error(){},debug(){}},
    setTimeout:cb=>{queueMicrotask(cb);}, Date
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../src/diagnostics/monitor.js"),"utf8"),context);
  return {elements,listeners,logs,actions,context,bridge};
}

(async()=>{
  const h=buildHarness(true);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(h.elements.get("monitorStatusTitle").textContent,"Ready");
  assert(!h.elements.get("diagnosticConsole").children.some(r=>String(r.textContent).includes("startup")),"technical startup detail must not be shown in operator view");

  h.context.console.error("console failure");
  h.listeners.error({message:"startup exception",error:new Error("startup exception")});
  h.listeners.unhandledrejection({reason:new Error("promise failure")});
  await new Promise(resolve=>setImmediate(resolve));
  assert(h.logs.some(e=>e.message.includes("console failure")));
  assert(h.logs.some(e=>e.message.includes("Unhandled renderer error")));
  assert(h.logs.some(e=>e.message.includes("Unhandled promise rejection")));
  assert.equal(h.elements.get("monitorStatusTitle").textContent,"Rush ID Maker needs attention");
  const visible = h.elements.get("diagnosticConsole").children.map(r=>r.children?.map(c=>c.textContent).join(" ") || r.textContent).join("\n");
  assert(!visible.includes("console failure"));
  assert(!visible.includes("startup exception"));
  assert(!visible.includes("promise failure"));

  h.elements.get("toggleDiagnostics").onclick();
  assert.equal(h.elements.get("monitorBody").hidden,false);
  h.context.window.DiagnosticMonitor.emit("DEBUG","PHOTO","hidden capture");
  await new Promise(resolve=>setImmediate(resolve));
  await h.elements.get("copyDiagnostics").onclick();
  await h.elements.get("saveDiagnostics").onclick();
  assert(h.actions.copy.includes("Rush ID Maker Status Summary"));
  assert(h.actions.save.includes("Rush ID Maker Status Summary"));
  assert(!h.actions.copy.includes("hidden capture"));
  assert(!h.actions.copy.includes("console failure"));
  assert(!h.actions.save.includes("promise failure"));

  await h.elements.get("clearDiagnostics").onclick();
  await new Promise(resolve=>setImmediate(resolve));
  assert.strictEqual(h.actions.rawClear,undefined,"Clear status must not erase background technical evidence");
  assert.equal(h.elements.get("monitorStatusTitle").textContent,"Ready");
  assert(h.elements.get("diagnosticPath").textContent.includes("evidence was kept"));

  const fallback=buildHarness(false);
  fallback.listeners.error({message:"missing application API",error:new Error("missing application API")});
  await new Promise(resolve=>setImmediate(resolve));
  const fallbackVisible=fallback.elements.get("diagnosticConsole").children.map(r=>r.children?.map(c=>c.textContent).join(" ") || r.textContent).join("\n");
  assert(fallbackVisible.includes("Rush ID Maker needs attention"));
  assert(!fallbackVisible.includes("missing application API"));

  console.log("PASS v0.12.46+ monitor contract: background diagnostics remain captured/redacted while the operator view exposes only plain-language status and summary export.");
})().catch(e=>{console.error(e);process.exitCode=1;});

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { RendererComputeService } = require("../src/services/RendererComputeService.js");
const { LayoutService } = require("../src/services/LayoutService.js");
const { LayoutEngine } = require("../src/engines/LayoutEngine.js");

const main = fs.readFileSync(path.join(__dirname, "../src/main.js"), "utf8");
const preload = fs.readFileSync(path.join(__dirname, "../src/preload.js"), "utf8");

assert(preload.includes('require("electron")'), "sandbox-ready preload still needs the Electron bridge");
assert(!/require\(["']\.\//.test(preload), "preload must not require local application modules");
assert(!/require\(["']\.\.\//.test(preload), "preload must not require parent application modules");
assert(preload.includes('ipcRenderer.sendSync("renderer-compute-sync"'), "pure renderer computations must cross the narrow compute IPC facade");
assert(preload.includes('renderer compute modules isolated behind trusted IPC'), "preload diagnostics must identify the new isolation boundary");
assert(main.includes('function trustedSync(channel, handler)'), "main process must validate synchronous compute IPC callers");
assert(main.includes('trustedSync("renderer-compute-sync"'), "renderer compute IPC channel must be registered through the trusted wrapper");
assert(main.includes('new RendererComputeService({ layoutService: application.layout })'), "main process must own renderer compute implementations");
assert(/sandbox:\s*(true|false)/.test(main), "sandbox policy must remain explicit; v0.12.54 preparation permits later enablement without invalidating the isolation contract");

const service = new RendererComputeService({ layoutService: new LayoutService({ engine: new LayoutEngine() }) });
assert(service.templates().some(t => t.id === "two-inch"), "template data must remain available through compute service");
assert.strictEqual(service.getIDTemplate("two-inch").widthIn, 2, "template lookup must preserve physical dimensions");
assert.strictEqual(service.getIDTemplate("missing"), null, "missing template lookup must preserve null behavior");
assert.strictEqual(service.normalizePackagePreset, undefined, "compute service should expose operations through execute rather than renderer-owned implementation methods");

const normalized = service.execute("normalizePackagePreset", [{
  id: "preset-test",
  name: "2x2",
  items: [{ width: 2, height: 2, quantity: 6, orientationMode: "auto" }],
  margin: 0,
  gap: 0,
  spacingMode: "borderless",
  rotate: "smart"
}]);
assert.strictEqual(normalized.items[0].quantity, 6, "package normalization must survive the IPC ownership move");

const layout = service.execute("calculateLayout", [[{ width: 2, height: 2, quantity: 6, orientationMode: "auto" }], { margin: 0, gap: 0, autoRotate: true }]);
assert(Array.isArray(layout.sheets) && layout.sheets.length >= 1, "layout calculation must remain available through the compute service");

const crop = service.execute("calculateFramingCrop", [{
  sourceWidth: 1200,
  sourceHeight: 1200,
  targetWidth: 2,
  targetHeight: 2,
  face: null,
  eyeLineY: null,
  targetEyeLine: 0.4,
  faceSafe: false,
  zoom: 1,
  offsetX: 0,
  offsetY: 0
}]);
assert(crop && crop.crop && Number.isFinite(crop.crop.width) && crop.crop.width > 0, "framing transform must remain available through the compute service");
assert.throws(() => service.execute("not-a-real-operation", []), /Unsupported renderer compute operation/, "unknown compute operations must be rejected");

console.log("PASS: v0.12.54 preload local-module isolation and trusted renderer compute IPC preparation");

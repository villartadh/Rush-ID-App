const assert = require("assert");
const fs = require("fs");
const path = require("path");

const main = fs.readFileSync(path.join(__dirname, "../src/main.js"), "utf8");
const preload = fs.readFileSync(path.join(__dirname, "../src/preload.js"), "utf8");
const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, "../package.json"), "utf8"));

const [major, minor, patch] = pkg.version.split(".").map(Number);
assert(major > 0 || minor > 12 || (minor === 12 && patch >= 55), "release version must retain the v0.12.55+ sandbox contract");
assert(main.includes("contextIsolation: true"), "context isolation must remain enabled");
assert(main.includes("nodeIntegration: false"), "renderer Node integration must remain disabled");
assert(main.includes("sandbox: true"), "v0.12.55 must enable Electron renderer sandboxing");
assert(!main.includes("sandbox: false"), "v0.12.55 must not silently retain the unsandboxed renderer setting");
assert(preload.includes('require("electron")'), "sandboxed preload must retain the Electron bridge");
assert(!/require\(["']\.\//.test(preload), "sandboxed preload must not require local application modules");
assert(!/require\(["']\.\.\//.test(preload), "sandboxed preload must not require parent application modules");
assert(preload.includes('ipcRenderer.sendSync("renderer-compute-sync"'), "sandboxed preload must retain the trusted compute IPC facade");
assert(preload.includes("Electron renderer sandbox enabled"), "diagnostics must identify sandbox enablement");
assert(preload.includes("process.sandboxed"), "preload diagnostics should expose Electron sandbox runtime status");
assert(main.includes('trustedSync("renderer-compute-sync"'), "sandbox must not bypass trusted synchronous compute IPC validation");
assert(main.includes("setWindowOpenHandler"), "popup blocking must remain enabled");
assert(main.includes('will-navigate'), "navigation blocking must remain enabled");

console.log("PASS: v0.12.55 Electron renderer sandbox enabled with isolated preload and trusted compute IPC");

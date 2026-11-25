const fs = require("fs");
const path = require("path");
const assert = require("assert");
const root = path.join(__dirname, "..");
const renderer = fs.readFileSync(path.join(root, "src", "renderer.js"), "utf8");
const main = fs.readFileSync(path.join(root, "src", "main.js"), "utf8");

assert(renderer.includes("SESSION_STORAGE_KEY"), "renderer session id must survive renderer reloads");
assert(renderer.includes("sessionStorage.getItem(SESSION_STORAGE_KEY)"), "renderer must restore its session id after Start New Job reload");
const monitor = fs.readFileSync(path.join(root, "src", "diagnostics", "monitor.js"), "utf8");
assert(monitor.includes("bridge.snapshot()"), "reload must restore the main-session ring");
assert(main.includes('trustedHandle("diagnostic-snapshot"'), "main retains snapshot across jobs");
assert(main.includes("mainSessionId: MAIN_SESSION_ID"), "diagnostic info must expose the main application session id");
assert(renderer.includes('$(' + '"newJob"' + ').addEventListener("click", () => { location.reload(); });'), "Start New Job handler must remain present");
assert(!renderer.includes('clearCurrentLog();\n  logEvent("INFO", "APP", "Start New Job"'), "Start New Job must never clear the diagnostic log");
console.log("PASS: v0.12.35 diagnostic log persists across Start New Job");

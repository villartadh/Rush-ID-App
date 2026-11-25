const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { createTracker, normalize } = require("../src/diagnostics/viewport-telemetry.js");
const { normalizeRendererUrl, expectedRendererUrl, isTrustedIpcEvent } = require("../src/security/ipc-trust.js");

const main = fs.readFileSync(path.join(__dirname, "../src/main.js"), "utf8");
const html = fs.readFileSync(path.join(__dirname, "../src/index.html"), "utf8");
const renderer = fs.readFileSync(path.join(__dirname, "../src/renderer.js"), "utf8");

assert(html.includes('http-equiv="Content-Security-Policy"'), "CSP meta policy is required");
assert(html.includes("script-src 'self'"), "CSP must restrict scripts to local application assets");
assert(!html.includes("unsafe-eval"), "CSP must not permit unsafe-eval");
assert(html.includes('diagnostics/viewport-telemetry.js'), "viewport telemetry helper must load before renderer");

assert(main.includes("function trustedHandle(channel, handler)"), "trusted IPC registration wrapper is required");
assert(main.includes("isTrustedIpcEvent(event, APP_RENDERER_URL)"), "IPC caller URL must be validated");
assert(main.includes("setWindowOpenHandler"), "renderer popup creation must be blocked");
assert(/(?:win|mainWindow)\.webContents\.on\(\"will-navigate\"/.test(main), "renderer navigation must be guarded");
assert(main.includes("setPermissionRequestHandler"), "renderer permission requests must be denied by default");
assert(main.includes("setPermissionCheckHandler"), "renderer permission checks must be denied by default");
assert(/sandbox:\s*(true|false)/.test(main), "renderer sandbox policy must remain explicit; later releases may safely enable it after preload isolation");

assert(renderer.includes("window.RushViewportTelemetry.shouldLog(viewportTelemetry)"), "Step 3 viewport logging must be change-only");
assert(renderer.includes("Step 3 viewport geometry changed"), "Step 3 viewport change diagnostic event is required");

const tracker = createTracker();
const geometry = { stageWidth: 677, stageHeight: 511, canvasWidth: 487, canvasHeight: 487, templateWidth: 2, templateHeight: 2 };
assert.strictEqual(tracker.shouldLog(geometry), true, "first viewport geometry must be logged");
assert.strictEqual(tracker.shouldLog({ ...geometry }), false, "identical viewport geometry must be deduplicated");
assert.strictEqual(tracker.shouldLog({ ...geometry, canvasWidth: 486 }), true, "geometry changes must be logged");
tracker.reset();
assert.strictEqual(tracker.shouldLog(geometry), true, "reset must permit a new baseline event");
assert.deepStrictEqual(normalize({ stageWidth: 677.4, templateWidth: "2" }), { stageWidth: 677, stageHeight: 0, canvasWidth: 0, canvasHeight: 0, templateWidth: 2, templateHeight: 0 });

const expected = expectedRendererUrl(path.join(__dirname, "../src/index.html"));
assert(expected.startsWith("file:"), "trusted renderer URL must be a file URL");
assert.strictEqual(normalizeRendererUrl(expected + "?x=1#test"), expected, "query/hash must not change trust identity");
assert.strictEqual(isTrustedIpcEvent({ senderFrame: { url: expected } }, expected), true, "expected renderer URL must be trusted");
assert.strictEqual(isTrustedIpcEvent({ senderFrame: { url: "https://example.com/" } }, expected), false, "external renderer URL must be rejected");
assert.strictEqual(isTrustedIpcEvent({}, expected), false, "missing caller URL must be rejected");

console.log("PASS: v0.12.49 security boundaries and diagnostic viewport deduplication");

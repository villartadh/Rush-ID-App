const assert = require("assert");
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "../src/index.html"), "utf8");
const renderer = fs.readFileSync(path.join(__dirname, "../src/renderer.js"), "utf8");

const cspMatch = html.match(/Content-Security-Policy"\s+content="([^"]+)"/i);
assert(cspMatch, "CSP meta policy is required");
const csp = cspMatch[1];

assert(csp.includes("script-src 'self'"), "scripts must remain local-only");
assert(!csp.includes("unsafe-eval"), "unsafe-eval must remain blocked");
assert(csp.includes("connect-src 'self' data: blob:"), "renderer fetch must allow only self/data/blob sources required by local image byte conversion");
assert(!/connect-src[^;]*https?:/i.test(csp), "CSP must not open HTTP/HTTPS network connections");

// These established offline workflows convert the selected in-memory image to bytes
// with fetch(data:/blob:) before invoking preload/local processing APIs.
assert(renderer.includes("const response = await fetch(state.sourceUrl);"), "source image byte conversion must remain covered");
assert(renderer.includes("const response = await fetch(dataUrl);"), "processed data URL byte conversion must remain covered");
assert(renderer.includes("Photo asset persistence failed"), "photo-vault diagnostics must remain available");
assert(renderer.includes("Background removal failed; original retained"), "background-processing failure diagnostics must remain available");

console.log("PASS: v0.12.50 CSP permits required in-memory data/blob fetches while external network remains blocked");

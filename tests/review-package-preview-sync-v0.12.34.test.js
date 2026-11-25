const fs = require("fs");
const path = require("path");
const assert = require("assert");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "src", "index.html"), "utf8");
const renderer = fs.readFileSync(path.join(root, "src", "renderer.js"), "utf8");
const pkg = require(path.join(root, "package.json"));

assert(html.includes('aria-label="Photo preview and cutout editor"'), "Step 2 must retain Photo preview & cutout.");
assert(!html.includes("Current ID Output Preview"), "Step 2 must not contain Current ID Output Preview.");
assert(!renderer.includes("function renderSynchronizedReviewIDPreview()"), "Dedicated Step 2 ID output preview must be removed.");
assert(!renderer.includes("function renderOrientationPreview()"), "Step 3 must not retain the redundant orientation preview renderer.");
assert(renderer.includes('if (n === 2) {\n    renderLivePreview();'), "Entering Step 2 must render the single photo preview.");
assert(!renderer.includes("renderSynchronizedReviewIDPreview"), "No stale Step 2 ID preview renderer calls may remain.");
console.log("PASS: v0.12.38 single Step 2 photo preview contract");

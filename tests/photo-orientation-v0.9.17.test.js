const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "src", "index.html"), "utf8");
const renderer = fs.readFileSync(path.join(root, "src", "renderer.js"), "utf8");
const layout = fs.readFileSync(path.join(root, "src", "layout", "layout-engine.js"), "utf8");

for (const token of ['id="photoOrientation"', 'value="auto"', 'value="portrait"', 'value="landscape"']) {
  if (!html.includes(token)) throw new Error(`Photo orientation UI missing: ${token}`);
}
for (const token of ['normalizeOrientationMode', 'orientedDimensions', 'orientationMode', 'photoOrientation']) {
  if (!renderer.includes(token)) throw new Error(`Renderer orientation contract missing: ${token}`);
}
if (!layout.includes('item.orientationMode !== "auto"')) throw new Error("Forced photo orientation must constrain layout rotation.");
console.log("PASS: v0.9.17 photo orientation contract");

const fs = require("fs");
const path = require("path");
const assert = require("assert");

const html = fs.readFileSync(path.join(__dirname, "..", "src", "index.html"), "utf8");
const renderer = fs.readFileSync(path.join(__dirname, "..", "src", "renderer.js"), "utf8");

const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
const refs = [...renderer.matchAll(/\$\("([^"]+)"\)/g)].map(match => match[1]);
const missing = [...new Set(refs.filter(id => !ids.has(id)))];
const legacyPrintRefs = new Set([
  "printerSelect", "printDpi", "printQuality", "printBorderless", "printCopies",
  "printScaleX", "printScaleY", "printOffsetX", "printOffsetY"
]);
const unexpectedMissing = missing.filter(id => !legacyPrintRefs.has(id));

assert.deepStrictEqual(unexpectedMissing, [], `Renderer references missing HTML elements: ${unexpectedMissing.join(", ")}`);
for (const id of legacyPrintRefs) assert.ok(!html.includes(`id="${id}"`), `Legacy print control remains in HTML: ${id}`);
assert.match(html, /appVersionLabel/);
assert.match(html, /id="faceSafe"/);
assert.match(html, /id="faceGuidePanel"/);
assert.match(html, /id="applyFaceGuide"/);
assert.match(html, /id="clearFaceGuide"/);

console.log("PASS: UI/renderer element smoke test");

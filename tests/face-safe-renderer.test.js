const assert = require("assert");
const fs = require("fs");

const preload = fs.readFileSync("src/preload.js", "utf8");
const renderer = fs.readFileSync("src/renderer.js", "utf8");

assert.match(preload, /planFaceSafeCrop/);
assert.match(preload, /planFaceSafeCrop,?\s*$/m);
assert.match(renderer, /templates: ID_TEMPLATES, planFaceSafeCrop/);
assert.match(renderer, /autoRotate: \$\("rotate"\)\.value !== "no"/);
assert.match(renderer, /Face-safe crop failed/);

console.log("PASS: face-safe renderer integration tests");

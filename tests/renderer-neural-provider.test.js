const fs = require('fs');
const path = require('path');
const assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer.js'), 'utf8');
assert.ok(src.includes('result.engine === "neural-local"'));
assert.ok(src.includes('result.fallbackReason || null'));
assert.ok(src.includes('Local Neural Matting'));
assert.ok(src.includes('GrabCut fallback'));
console.log('PASS: v0.9.13 renderer neural-provider integration');

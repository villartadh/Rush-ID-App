const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const history = fs.readFileSync(path.join(root, 'src', 'infrastructure', 'persistence', 'job-history-store.js'), 'utf8');

assert.match(renderer, /readPhotoVault\(id, 'source'\)/);
assert.match(renderer, /readPhotoVault\(id, 'processed'\)/);
assert.match(renderer, /inferImageMime/);
assert.match(renderer, /bytesToObjectUrl/);
assert.match(renderer, /sourceMime/);
assert.match(renderer, /processedMime/);
assert.match(renderer, /if \(!state\.sourceImage && state\.processedImage\)/);
assert.match(history, /sourceMime/);
assert.match(history, /processedMime/);
assert.match(renderer, /record\.assets\?\.processed \|\| record\.assets\?\.source/);

const badPattern = /state\.sourceUrl = `data:image\/png;base64,\$\{asset\.data\}`/;
assert(!badPattern.test(renderer), 'reprint must not blindly treat processed PNG as the original source');
console.log('PASS: v0.12.25 reprint source/processed fidelity contract');

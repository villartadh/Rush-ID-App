const assert = require('assert');
const fs = require('fs');
const path = require('path');
const detector = require('../tools/detect-face.js');

assert.strictEqual(typeof detector.detectFaceFromBuffer, 'function');
assert.ok(fs.existsSync(path.join(__dirname, '..', 'tools', 'face-detector.py')));
assert.ok(fs.existsSync(path.join(__dirname, '..', 'tools', 'face-detector-requirements.txt')));
assert.ok(fs.existsSync(path.join(__dirname, '..', 'tools', 'install-face-engine.ps1')));
assert.match(fs.readFileSync(path.join(__dirname, '..', 'src', 'preload.js'), 'utf8'), /detectFace/);
assert.match(fs.readFileSync(path.join(__dirname, '..', 'src', 'main.js'), 'utf8'), /detect-face/);
console.log('PASS: local detector contract tests');

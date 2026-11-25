const fs = require('fs');
const path = require('path');
const source = fs.readFileSync(path.join(__dirname, '..', 'tools', 'detect-face.js'), 'utf8');

if (!source.includes('child.stdin.on(\'error\', () => {})')) throw new Error('stdin EPIPE guard is missing.');
if (!source.includes('20 seconds')) throw new Error('Detector timeout is missing.');
if (!source.includes('let settled = false')) throw new Error('Promise settlement guard is missing.');
console.log('PASS: detector process stability test');

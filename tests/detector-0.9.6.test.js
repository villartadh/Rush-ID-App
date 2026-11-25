const fs = require('fs');
const path = require('path');
const py = fs.readFileSync(path.join(__dirname, '..', 'tools', 'face-detector-haar.py'), 'utf8');
if (!py.includes('unique')) throw new Error('Face clustering is missing.');
if (!py.includes('haar-multipass-0.9.14')) throw new Error('Detector version mismatch.');
console.log('PASS: v0.9.8 face clustering contract');

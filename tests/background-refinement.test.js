const fs = require('fs');
const path = require('path');
const py = fs.readFileSync(path.join(__dirname, '..', 'tools', 'background-remove.py'), 'utf8');
if (!py.includes('Conservative portrait prior')) throw new Error('Portrait prior missing.');
if (!py.includes('refine_alpha')) throw new Error('Alpha refinement missing.');
if (!py.includes('grabcut-local-0.9.18')) throw new Error('Processor version mismatch.');
console.log('PASS: v0.9.8 portrait segmentation refinement contract');

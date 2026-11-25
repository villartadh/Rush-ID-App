const fs = require('fs');
const path = require('path');
const py = fs.readFileSync(path.join(__dirname, '..', 'tools', 'background-remove.py'), 'utf8');
if (!py.includes("choose_processing_profile")) throw new Error('Background worker is not using the hardware-adaptive processing profile.');
if (!py.includes("max_side=max_side")) throw new Error('Background worker does not pass the adaptive max-side into neural matting.');
if (!py.includes("min(1000,max_side or 1000)")) throw new Error('GrabCut fallback is not capped at 1000px.');
if (!py.includes("default=3")) throw new Error('Background worker iteration default is not 3.');
if (!py.includes("grabcut-local-0.9.18")) throw new Error('Background worker version mismatch.');
console.log('PASS: background removal performance configuration');

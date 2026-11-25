const fs = require('fs');
const service = fs.readFileSync('src/services/PrintingService.js', 'utf8');
const engine = fs.readFileSync('src/printing/print-engine.js', 'utf8');
if (!service.includes('pageSize: { width: this.printEngine.inchesToMicrons(profile.paper.widthIn), height: this.printEngine.inchesToMicrons(profile.paper.heightIn) }')) {
  throw new Error('Custom physical pageSize orientation contract missing.');
}
if (/landscape\s*:\s*profile\.paper\.widthIn\s*>\s*profile\.paper\.heightIn/.test(service)) {
  throw new Error('Redundant Electron landscape flag still present in PrintingService.');
}
if (!engine.includes("const DEFAULT_PAPER = { id: '4x6', name: '4 × 6 in', widthIn: 6, heightIn: 4 };")) {
  throw new Error('4 × 6 landscape default paper contract missing.');
}
console.log('PASS: v0.12.23 print orientation contract');

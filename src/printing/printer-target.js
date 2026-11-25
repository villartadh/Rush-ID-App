const TARGET_PRINTER = {
  model: 'Epson L11050',
  manufacturer: 'Epson',
  match: [/\bL11050\b/i],
  primaryPaper: { id: '4x6', name: '4 × 6 in', widthIn: 6, heightIn: 4 },
  supportedMedia: [
    { id: '4x6', name: '4 × 6 in', widthMm: 101.6, heightMm: 152.4 },
    { id: '5x7', name: '5 × 7 in', widthMm: 127, heightMm: 177.8 },
    { id: '8x10', name: '8 × 10 in', widthMm: 203.2, heightMm: 254 },
    { id: 'a4', name: 'A4', widthMm: 210, heightMm: 297 },
    { id: 'a3', name: 'A3', widthMm: 297, heightMm: 420 },
    { id: 'a3plus', name: 'A3+', widthMm: 329, heightMm: 482 }
  ],
  maxPaperMm: { width: 329, height: 1200 },
  borderless4x6: true
};

function isTargetPrinter(printer = {}) {
  const values = [printer.name, printer.displayName, printer.description].filter(Boolean).map(String);
  return values.some(value => TARGET_PRINTER.match.some(pattern => pattern.test(value)));
}

function rankPrinter(printer = {}) {
  if (isTargetPrinter(printer)) return 0;
  if (printer.isDefault) return 1;
  return 2;
}

module.exports = { TARGET_PRINTER, isTargetPrinter, rankPrinter };

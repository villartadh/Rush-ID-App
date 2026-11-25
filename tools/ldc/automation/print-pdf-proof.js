const crypto = require('crypto');

const EXPECTED = Object.freeze({
  paperWidthIn: 6,
  paperHeightIn: 4,
  dpi: 300,
  rasterWidthPx: 1800,
  rasterHeightPx: 1200,
  widthPt: 432,
  heightPt: 288
});

function sha256Buffer(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function decodePngDataUrl(dataUrl) {
  const match = String(dataUrl || '').match(/^data:image\/png;base64,([A-Za-z0-9+/=]+)$/);
  if (!match) throw new Error('Calibration raster must be a base64 PNG data URL.');
  const buffer = Buffer.from(match[1], 'base64');
  if (buffer.length < 24 || buffer.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    throw new Error('Calibration raster is not a valid PNG file.');
  }
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  return { buffer, width, height, sha256: sha256Buffer(buffer) };
}

function inspectPdfBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 32) throw new Error('Generated PDF is empty or invalid.');
  const text = buffer.toString('latin1');
  const header = text.slice(0, 16);
  const pageMatches = text.match(/\/Type\s*\/Page\b/g) || [];
  const mediaBoxes = [];
  const mediaBoxRe = /\/MediaBox\s*\[\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*\]/g;
  let match;
  while ((match = mediaBoxRe.exec(text))) {
    const x1 = Number(match[1]);
    const y1 = Number(match[2]);
    const x2 = Number(match[3]);
    const y2 = Number(match[4]);
    mediaBoxes.push({ x1, y1, x2, y2, widthPt: x2 - x1, heightPt: y2 - y1 });
  }
  const imageXObjectCount = (text.match(/\/Subtype\s*\/Image\b/g) || []).length;
  return {
    bytes: buffer.length,
    sha256: sha256Buffer(buffer),
    header,
    eofPresent: /%%EOF\s*$/.test(text.trimEnd()),
    pageCount: pageMatches.length,
    mediaBoxes,
    imageXObjectCount
  };
}

function near(actual, expected, tolerance) {
  return Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance;
}

function validatePrintPdfEvidence({ rasterDataUrl, pdfBuffer, expected = EXPECTED } = {}) {
  const raster = decodePngDataUrl(rasterDataUrl);
  const pdf = inspectPdfBuffer(pdfBuffer);
  const expectedBox = pdf.mediaBoxes.find(box => near(box.widthPt, expected.widthPt, 0.75) && near(box.heightPt, expected.heightPt, 0.75));
  const checks = [
    { id: 'PDF-R01', name: 'Calibration raster width', status: raster.width === expected.rasterWidthPx ? 'PASS' : 'FAIL', expected: expected.rasterWidthPx, actual: raster.width },
    { id: 'PDF-R02', name: 'Calibration raster height', status: raster.height === expected.rasterHeightPx ? 'PASS' : 'FAIL', expected: expected.rasterHeightPx, actual: raster.height },
    { id: 'PDF-P01', name: 'PDF header', status: /^%PDF-/.test(pdf.header) ? 'PASS' : 'FAIL', expected: '%PDF-', actual: pdf.header },
    { id: 'PDF-P02', name: 'PDF EOF marker', status: pdf.eofPresent ? 'PASS' : 'FAIL', expected: true, actual: pdf.eofPresent },
    { id: 'PDF-P03', name: 'PDF page count', status: pdf.pageCount === 1 ? 'PASS' : 'FAIL', expected: 1, actual: pdf.pageCount },
    { id: 'PDF-P04', name: '4x6 MediaBox', status: expectedBox ? 'PASS' : 'FAIL', expected: `${expected.widthPt}x${expected.heightPt} pt`, actual: pdf.mediaBoxes.map(box => `${box.widthPt}x${box.heightPt} pt`).join(', ') || 'none' },
    { id: 'PDF-P05', name: 'PDF byte payload', status: pdf.bytes > 1024 ? 'PASS' : 'FAIL', expected: '>1024 bytes', actual: pdf.bytes }
  ];
  const failed = checks.filter(check => check.status === 'FAIL');
  return {
    schemaVersion: 1,
    status: failed.length ? 'FAIL' : 'PASS',
    expected: { ...expected },
    raster: { width: raster.width, height: raster.height, bytes: raster.buffer.length, sha256: raster.sha256 },
    pdf,
    checks,
    failureCount: failed.length,
    physicalPrinterStatus: 'PENDING_HIGHER_LEVEL_HARDWARE_GATE',
    physicalPrinterClaim: 'Print-to-PDF verifies the software/rendering print pipeline only. It does not prove Epson paper feed, mechanical alignment, ink/color, driver-specific scaling, or measured physical output.'
  };
}

module.exports = { EXPECTED, sha256Buffer, decodePngDataUrl, inspectPdfBuffer, validatePrintPdfEvidence };

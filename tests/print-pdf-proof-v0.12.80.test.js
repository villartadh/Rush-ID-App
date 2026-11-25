const assert = require('assert');
const { decodePngDataUrl, inspectPdfBuffer, validatePrintPdfEvidence, EXPECTED } = require('../tools/ldc/automation/print-pdf-proof.js');

function fakePng(width = 1800, height = 1200) {
  const buffer = Buffer.alloc(64);
  Buffer.from('89504e470d0a1a0a', 'hex').copy(buffer, 0);
  buffer.writeUInt32BE(13, 8);
  buffer.write('IHDR', 12, 4, 'ascii');
  buffer.writeUInt32BE(width, 16);
  buffer.writeUInt32BE(height, 20);
  return `data:image/png;base64,${buffer.toString('base64')}`;
}

function fakePdf(widthPt = 432, heightPt = 288) {
  const body = `%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Count 1 /Kids [3 0 R] >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${widthPt} ${heightPt}] /Resources << /XObject << /Im0 4 0 R >> >> >>\nendobj\n4 0 obj\n<< /Type /XObject /Subtype /Image /Width 1800 /Height 1200 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Length 1 >>\nstream\n0\nendstream\nendobj\n`;
  const padding = ' '.repeat(Math.max(0, 1500 - body.length));
  return Buffer.from(`${body}${padding}\n%%EOF\n`, 'latin1');
}

const raster = decodePngDataUrl(fakePng());
assert.strictEqual(raster.width, EXPECTED.rasterWidthPx);
assert.strictEqual(raster.height, EXPECTED.rasterHeightPx);
const pdf = inspectPdfBuffer(fakePdf());
assert.strictEqual(pdf.pageCount, 1);
assert.strictEqual(pdf.mediaBoxes[0].widthPt, 432);
assert.strictEqual(pdf.mediaBoxes[0].heightPt, 288);
assert.strictEqual(pdf.imageXObjectCount, 1);
const pass = validatePrintPdfEvidence({ rasterDataUrl: fakePng(), pdfBuffer: fakePdf() });
assert.strictEqual(pass.status, 'PASS', JSON.stringify(pass, null, 2));
assert.strictEqual(pass.failureCount, 0);
assert.strictEqual(pass.physicalPrinterStatus, 'PENDING_HIGHER_LEVEL_HARDWARE_GATE');
const wrongRaster = validatePrintPdfEvidence({ rasterDataUrl: fakePng(1200, 1800), pdfBuffer: fakePdf() });
assert.strictEqual(wrongRaster.status, 'FAIL');
assert(wrongRaster.checks.some(item => item.id === 'PDF-R01' && item.status === 'FAIL'));
const wrongPaper = validatePrintPdfEvidence({ rasterDataUrl: fakePng(), pdfBuffer: fakePdf(612, 792) });
assert.strictEqual(wrongPaper.status, 'FAIL');
assert(wrongPaper.checks.some(item => item.id === 'PDF-P04' && item.status === 'FAIL'));
console.log('PASS v0.12.80 Print-to-PDF proof validator: 1800x1200 calibration raster, one-page 6x4 MediaBox, PDF integrity, negative raster and wrong-paper cases, and physical-hardware separation are enforced.');

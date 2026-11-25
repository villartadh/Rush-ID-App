const assert = require('assert');
const fs = require('fs');
const { PrintingService } = require('../src/services/PrintingService.js');

let loadedPath = null;
let closed = false;
class FakeBrowserWindow {
  constructor(options) {
    assert.strictEqual(options.show, false);
    this.webContents = {
      print: (_settings, callback) => callback(true, '')
    };
  }
  async loadFile(filePath) {
    loadedPath = filePath;
    const html = fs.readFileSync(filePath, 'utf8');
    assert.ok(html.includes('PRINT-LARGE-PHOTO-MARKER'));
    assert.ok(html.length > 2 * 1024 * 1024);
  }
  isDestroyed() { return closed; }
  close() { closed = true; }
}

async function main() {
  const service = new PrintingService({ BrowserWindow: FakeBrowserWindow });
  const result = await service.submit({
    profile: { printerName: 'Test Printer', paper: { id: '4x6', widthIn: 6, heightIn: 4 } },
    imageData: `data:image/png;base64,PRINT-LARGE-PHOTO-MARKER${'A'.repeat(2 * 1024 * 1024)}`,
    copies: 1
  });
  assert.strictEqual(result.ok, true);
  assert.ok(loadedPath);
  assert.strictEqual(fs.existsSync(loadedPath), false, 'temporary print HTML should be removed');
  assert.strictEqual(fs.existsSync(require('path').dirname(loadedPath)), false, 'temporary print directory should be removed');
  console.log('PASS: printing loads large photo documents from a temporary file and cleans up');
}

main().catch(error => { console.error(error); process.exitCode = 1; });

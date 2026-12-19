'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const { crc32 } = require('node:zlib');

const prefix = 'data:image/png;base64,';
const signature = Buffer.from('89504e470d0a1a0a', 'hex');
const density = Buffer.alloc(21);
density.writeUInt32BE(9);
density.write('pHYs', 4);
density.writeUInt32BE(Math.round(300 / 0.0254), 8);
density.writeUInt32BE(Math.round(300 / 0.0254), 12);
density[16] = 1;
density.writeUInt32BE(crc32(density.subarray(4, 17)), 17);

// Canvas encoders commonly tag PNGs at 96 DPI. Replace only the physical
// resolution, preserving the exact compressed pixels and colour information.
function printPng(url) {
  if (typeof url !== 'string' || !url.startsWith(prefix) || url.length > 16 * 1024 * 1024)
    throw Error('Invalid sheet');
  const png = Buffer.from(url.slice(prefix.length), 'base64');
  if (!png.subarray(0, 8).equals(signature)) throw Error('Invalid PNG');
  const out = [signature];
  let pixels = false;
  for (let at = 8; at + 12 <= png.length;) {
    const length = png.readUInt32BE(at);
    const type = png.toString('latin1', at + 4, at + 8);
    const end = at + 12 + length;
    if (end > png.length || crc32(png.subarray(at + 4, end - 4)) !== png.readUInt32BE(end - 4))
      throw Error('Damaged sheet');
    const chunk = png.subarray(at, end);
    if (at === 8) {
      if (type !== 'IHDR' || length !== 13 || png.readUInt32BE(at + 8) !== 1800 ||
          png.readUInt32BE(at + 12) !== 1200) throw Error('Incorrect sheet dimensions');
      out.push(chunk, density);
    } else if (type === 'IEND') {
      if (!pixels || length || end !== png.length) throw Error('Incomplete sheet');
      return Buffer.concat([...out, chunk]);
    } else if (type === 'IDAT' || ['sRGB', 'cHRM', 'gAMA', 'iCCP', 'PLTE', 'tRNS'].includes(type)) {
      if (type === 'IDAT' && length) pixels = true;
      out.push(chunk);
    } else if (type !== 'pHYs') {
      throw Error('Unexpected canvas chunk');
    }
    at = end;
  }
  throw Error('Truncated sheet');
}

// Runs only in the existing, trusted photo page. No file access or new IPC
// surface is exposed to the renderer. Save only the sheet actually reviewed.
function currentSheet() {
  const image = document.getElementById('printPreviewImage');
  if (document.body.dataset.workflowStep !== '4' || !image || image.hidden ||
      !image.complete || image.naturalWidth !== 1800 || image.naturalHeight !== 1200 ||
      document.getElementById('printJob')?.disabled !== false || state.printing) return null;
  const layout = getLayout();
  const index = state.printPreviewSheet;
  if (!Number.isSafeInteger(index) || index < 0 || !layout.sheets[index] || printPaperPixels().dpi !== 300)
    return null;
  const png = drawPrintSheetCanvas(layout, index, 300).toDataURL('image/png');
  return png === image.src ? { png, number: index + 1, total: layout.sheets.length } : null;
}

async function writeNew(file, data) {
  if (!path.isAbsolute(file) || path.extname(file).toLowerCase() !== '.png' ||
      path.basename(file).includes(':')) throw Error('Expected a PNG destination');
  // Exclusive creation also rejects symlinks, existing photos and name races.
  const handle = await fs.open(file, 'wx', 0o600);
  try {
    await handle.writeFile(data);
    await handle.sync();
  } catch (error) {
    await handle.close();
    await fs.unlink(file).catch(() => {});
    throw error;
  }
  await handle.close();
}

function exportAction(dialog, photoUrl) {
  let busy = false;
  return async parent => {
    const trusted = () => parent && !parent.isDestroyed() && parent.webContents.getURL() === photoUrl;
    if (busy || !trusted()) return;
    busy = true;
    const notify = message => trusted() && dialog.showMessageBox(parent, {
      type: 'info', title: 'Save 4×6 sheet', message, buttons: ['OK']
    });
    const read = () => parent.webContents.executeJavaScript('(' + currentSheet.toString() + ')()');
    try {
      const sheet = await read();
      if (!trusted()) return;
      if (!sheet) return await notify('Open Step 4 and review a ready sheet before saving.');
      const choice = await dialog.showMessageBox(parent, {
        type: 'warning', title: 'Save 4×6 sheet',
        message: 'Save sheet ' + sheet.number + ' of ' + sheet.total + ' as a PNG?',
        detail: 'This copy contains the photo and is outside the encrypted vault. Choose a private folder. Only the displayed sheet will be saved.',
        buttons: ['Choose folder and name…', 'Cancel'], defaultId: 1, cancelId: 1
      });
      if (choice.response !== 0 || !trusted()) return;
      const dest = await dialog.showSaveDialog(parent, {
        title: 'Save current 4×6 sheet at 300 DPI',
        defaultPath: 'Rush-ID-4x6-sheet-' + sheet.number + '.png',
        filters: [{ name: 'PNG image', extensions: ['png'] }]
      });
      if (dest.canceled || !dest.filePath || !trusted()) return;
      const latest = await read();
      if (!trusted()) return;
      if (!latest || latest.number !== sheet.number || latest.total !== sheet.total || latest.png !== sheet.png)
        return await notify('The preview changed. Review the current sheet and try again.');
      await writeNew(dest.filePath, printPng(sheet.png));
      await notify('Sheet saved as a 4×6 PNG at 300 DPI.');
    } catch (error) {
      await notify(error.code === 'EEXIST' ? 'That file already exists. Choose a new name to keep both copies.' :
        'The sheet could not be saved. Check the preview and choose a new PNG file in a writable folder.');
    } finally {
      busy = false;
    }
  };
}

// Only a bounded sheet count crosses the photo window boundary.
async function reviewedCount(parent, photoUrl, authorized) {
  const trusted = () => parent && !parent.isDestroyed() &&
    parent.webContents.getURL() === photoUrl && authorized();
  if (!trusted()) return null;
  const total = await parent.webContents.executeJavaScript(
    '(' + currentSheet.toString() + ')()?.total ?? null');
  return trusted() && Number.isSafeInteger(total) && total > 0 && total <= 10000 ? total : null;
}

module.exports = { reviewedCount, currentSheet, printPng, writeNew, exportAction };

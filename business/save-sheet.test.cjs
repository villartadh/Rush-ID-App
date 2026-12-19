'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { crc32, deflateSync } = require('node:zlib');
const { reviewedCount, currentSheet, printPng, writeNew, exportAction } = require('./save-sheet.cjs');

function chunk(type, bytes) {
  const data = Buffer.concat([Buffer.from(type), bytes]);
  const buffer = Buffer.alloc(bytes.length + 12);
  buffer.writeUInt32BE(bytes.length);
  data.copy(buffer, 4);
  buffer.writeUInt32BE(crc32(data), buffer.length - 4);
  return buffer;
}

const pixels = chunk('IDAT', deflateSync(Buffer.alloc(1200 * (1 + 1800 * 3))));
function fixture(width = 1800, height = 1200) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width); header.writeUInt32BE(height, 4);
  header[8] = 8; header[9] = 2;
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header),
    chunk('pHYs', Buffer.from('00000ec400000ec401','hex')), pixels, chunk('IEND', Buffer.alloc(0))]);
}
const uri = buffer => 'data:image/png;base64,' + buffer.toString('base64');
const png = uri(fixture());

test('writes one 300 DPI marker and keeps the compressed pixel stream unchanged', () => {
  const result = printPng(png);
  assert.equal(result.length, fixture().length);
  assert.equal(result.readUInt32BE(41), 11811);
  assert.equal(result.readUInt32BE(45), 11811);
  assert.equal(result[49], 1);
  assert.equal(crc32(result.subarray(37, 50)), result.readUInt32BE(50));
  assert(result.subarray(54, 54 + pixels.length).equals(pixels));
  assert.deepEqual(printPng(uri(result)), result);
});
test('rejects malformed, damaged, oversized, truncated and wrong-size input', () => {
  const damaged = fixture(); damaged[80] ^= 1;
  for (const bad of ['', 'file:///photo', uri(damaged), uri(fixture(600)), uri(fixture(1800, 1199)),
    uri(fixture().subarray(0, -1)), uri(Buffer.concat([fixture(), pixels])), png + 'a'.repeat(16*1024*1024)])
    assert.throws(() => printPng(bad));
});

function scenario(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rush-sheet-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const dest = path.join(dir, 'synthetic.png');
  const messages = [];
  const sheet = { number: 2, total: 3, png };
  const parent = { isDestroyed: () => false, webContents: {
    getURL: () => 'file:///trusted', executeJavaScript: async () => ({ ...sheet })
  }};
  const dialog = {
    showMessageBox: async (_, opts) => { messages.push(opts); return { response: 0 }; },
    showSaveDialog: async (_, opts) => {
      assert.equal(opts.defaultPath, 'Rush-ID-4x6-sheet-2.png');
      return { filePath: dest };
    }
  };
  return {dir, dest, messages, parent, dialog, sheet, save: exportAction(dialog, 'file:///trusted')};
}
test('reads only the current reviewed Step 4 sheet and rejects stale, hidden or busy previews', () => {
  const image = { hidden: false, complete: true, naturalWidth: 1800, naturalHeight: 1200, src: png };
  const body = { dataset: { workflowStep: '4' } };
  const context = {
    state: { printing: false, printPreviewSheet: 1 },
    document: { body, getElementById: id => id === 'printPreviewImage' ? image : {disabled:false} },
    getLayout: () => ({sheets:[{}, {}, {}]}), printPaperPixels: () => ({dpi:300}),
    drawPrintSheetCanvas: (_, index, dpi) => {
      assert.equal(index, 1); assert.equal(dpi, 300); return {toDataURL: () => png};
    }
  };
  const read = () => vm.runInNewContext('(' + currentSheet.toString() + ')()', context);
  assert.deepEqual({...read()}, {png, number:2, total:3});
  for (const [obj, key, value] of [[body.dataset,'workflowStep','3'],[image,'src','old'],
    [context.state,'printing',true],[image,'hidden',true],[image,'complete',false],
    [image,'naturalWidth',100],[context.state,'printPreviewSheet',3]]) {
    const orig = obj[key]; obj[key] = value; assert.equal(read(),null); obj[key] = orig;
  }
});
test('requires consent, uses a generic file name and does not replace an existing export', async t => {
  const s = scenario(t);
  await s.save(s.parent);
  assert.deepEqual(fs.readFileSync(s.dest), printPng(png));
  assert.match(s.messages[0].detail, /outside the encrypted vault/);
  assert.equal(s.messages[0].defaultId, 1);
  fs.writeFileSync(s.dest, 'keep');
  await s.save(s.parent);
  assert.equal(fs.readFileSync(s.dest,'utf8'), 'keep');
  assert.match(s.messages.at(-1).message, /already exists/);
});
test('rejects relative paths, non-PNG and alternate data streams', async t => {
  const s = scenario(t);
  for (const name of ['relative.png',s.dest+'.exe',s.dest+':x.png']) await assert.rejects(writeNew(name, pixels));
  assert.deepEqual(fs.readdirSync(s.dir),[]);
});
test('cancelling either prompt leaves no file', async t => {
  const s = scenario(t);
  let count = 0;
  s.dialog.showSaveDialog = async () => { count++; return { canceled:true, filePath:s.dest }; };
  s.dialog.showMessageBox = async () => ({response:1});
  await s.save(s.parent);
  assert.equal(count,0);
  s.dialog.showMessageBox = async () => ({response:0});
  await s.save(s.parent);
  assert.equal(count,1);
  assert.deepEqual(fs.readdirSync(s.dir),[]);
});
test('rechecks the sheet and trusted window after picker returns', async t => {
  for (const change of [s=>s.sheet.number++,s=>s.sheet.total++,s=>s.sheet.png='changed',
    s=>s.parent.isDestroyed=()=>true,s=>s.parent.webContents.getURL=()=>'file:///elsewhere']) {
    const s = scenario(t);
    s.dialog.showSaveDialog = async () => { change(s); return {filePath:s.dest}; };
    await s.save(s.parent);
    assert.equal(fs.existsSync(s.dest),false);
  }
});
test('ignores a second click during export and hides file errors', async t => {
  const s = scenario(t);
  s.dialog.showSaveDialog = async () => { throw Error('private path'); };
  await Promise.all([s.save(s.parent), s.save(s.parent)]);
  assert.equal(s.messages.length,2);
  assert.doesNotMatch(JSON.stringify(s.messages), /private path/);
  assert.equal(fs.existsSync(s.dest),false);
});
test('another window cannot trigger an export', async t => {
  const s = scenario(t);
  s.parent.webContents.getURL=()=>'file:///business';
  s.parent.webContents.executeJavaScript=async()=>assert.fail('must not read a different page');
  await s.save(s.parent);
  assert.equal(s.messages.length,0);
});

test('only the reviewed sheet count leaves the photo page',async()=>{
  const url='file:///trusted';
  const parent={isDestroyed:()=>false,webContents:{getURL:()=>url,executeJavaScript:async script=>
    vm.runInNewContext(script,{document:{body:{dataset:{workflowStep:'4'}},getElementById:id=>id==='printJob'?{disabled:false}:{complete:true,naturalWidth:1800,naturalHeight:1200,src:png}},
      state:{printing:false,printPreviewSheet:0},getLayout:()=>({sheets:[{},{}]}),printPaperPixels:()=>({dpi:300}),drawPrintSheetCanvas:()=>({toDataURL:()=>png})})}};
  assert.equal(await reviewedCount(parent,url,()=>true),2);
  assert.equal(await reviewedCount(parent,url,()=>false),null);
  assert.equal(await reviewedCount(parent,'file:///other',()=>true),null);
  assert.equal(await reviewedCount(null,url,()=>true),null);
  for(const bad of [0,-1,1.5,10001,'2',{png},null]){
    parent.webContents.executeJavaScript=async()=>bad;
    assert.equal(await reviewedCount(parent,url,()=>true),null);
  }
  let unlocked=true;
  parent.webContents.executeJavaScript=async()=>{unlocked=false;return 3;};
  assert.equal(await reviewedCount(parent,url,()=>unlocked),null);
});

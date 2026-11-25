const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { packPackage } = require('../src/layout/layout-engine');

const EPS = 1e-8;

function countPlaced(layout) {
  return layout.sheets.reduce((sum, sheet) => sum + sheet.placed.length, 0);
}

function intersects(a, b) {
  return !(
    a.x + a.w <= b.x + EPS ||
    b.x + b.w <= a.x + EPS ||
    a.y + a.h <= b.y + EPS ||
    b.y + b.h <= a.y + EPS
  );
}

function assertLayoutInvariants(layout, inputItems, options, label) {
  const expectedTotal = inputItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  assert.strictEqual(layout.paperWidth, 6, `${label}: paper width must remain 6 in`);
  assert.strictEqual(layout.paperHeight, 4, `${label}: paper height must remain 4 in`);
  assert.strictEqual(layout.totalPhotos, expectedTotal, `${label}: total photo accounting mismatch`);
  assert.strictEqual(countPlaced(layout) + layout.impossible.length, expectedTotal, `${label}: placed + impossible must equal requested copies`);

  const usableW = 6 - layout.margin * 2;
  const usableH = 4 - layout.margin * 2;
  const seenCopies = new Set();

  layout.sheets.forEach((sheet, sheetIndex) => {
    sheet.placed.forEach((p, placementIndex) => {
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.w) && Number.isFinite(p.h), `${label}: placement must be finite`);
      assert.ok(p.x >= -EPS && p.y >= -EPS, `${label}: placement must not cross top/left usable bounds`);
      assert.ok(p.w > 0 && p.h > 0, `${label}: placement dimensions must be positive`);
      assert.ok(p.x + p.w <= usableW + EPS, `${label}: placement exceeds usable width on sheet ${sheetIndex + 1}`);
      assert.ok(p.y + p.h <= usableH + EPS, `${label}: placement exceeds usable height on sheet ${sheetIndex + 1}`);
      assert.ok(Number.isInteger(p.itemIndex) && p.itemIndex >= 0 && p.itemIndex < inputItems.length, `${label}: itemIndex must reference input item`);
      assert.ok(Number.isInteger(p.copy) && p.copy >= 0 && p.copy < inputItems[p.itemIndex].quantity, `${label}: copy index out of range`);
      const key = `${p.itemIndex}:${p.copy}`;
      assert.ok(!seenCopies.has(key), `${label}: duplicate copy placement ${key}`);
      seenCopies.add(key);

      for (let j = placementIndex + 1; j < sheet.placed.length; j += 1) {
        assert.ok(!intersects(p, sheet.placed[j]), `${label}: placements overlap on sheet ${sheetIndex + 1}`);
      }
    });
  });

  if (options.autoRotate === false) {
    assert.strictEqual(layout.rotatedPhotos, 0, `${label}: autoRotate=false must prevent layout rotation`);
  }
}

const fixtures = [
  {
    name: 'six-2x2-borderless',
    items: [{ width: 2, height: 2, quantity: 6, orientationMode: 'auto' }],
    options: { margin: 0, gap: 0, autoRotate: true },
    sheets: 1,
    impossible: 0
  },
  {
    name: 'seven-2x2-borderless-boundary',
    items: [{ width: 2, height: 2, quantity: 7, orientationMode: 'auto' }],
    options: { margin: 0, gap: 0, autoRotate: true },
    sheets: 2,
    impossible: 0
  },
  {
    name: 'twenty-four-1x1-borderless',
    items: [{ width: 1, height: 1, quantity: 24, orientationMode: 'auto' }],
    options: { margin: 0, gap: 0, autoRotate: true },
    sheets: 1,
    impossible: 0
  },
  {
    name: 'twenty-five-1x1-borderless-boundary',
    items: [{ width: 1, height: 1, quantity: 25, orientationMode: 'auto' }],
    options: { margin: 0, gap: 0, autoRotate: true },
    sheets: 2,
    impossible: 0
  },
  {
    name: 'four-3x2-borderless',
    items: [{ width: 3, height: 2, quantity: 4, orientationMode: 'auto' }],
    options: { margin: 0, gap: 0, autoRotate: true },
    sheets: 1,
    impossible: 0
  },
  {
    name: 'five-3x2-borderless-boundary',
    items: [{ width: 3, height: 2, quantity: 5, orientationMode: 'auto' }],
    options: { margin: 0, gap: 0, autoRotate: true },
    sheets: 2,
    impossible: 0
  },
  {
    name: 'mixed-school-package',
    items: [
      { width: 2, height: 2, quantity: 4, orientationMode: 'auto' },
      { width: 1, height: 1, quantity: 8, orientationMode: 'auto' }
    ],
    options: { margin: 0, gap: 0, autoRotate: true },
    impossible: 0
  },
  {
    name: 'manual-spacing-mixed-package',
    items: [
      { width: 2, height: 2, quantity: 3, orientationMode: 'auto' },
      { width: 1.5, height: 1, quantity: 6, orientationMode: 'auto' },
      { width: 1, height: 1, quantity: 5, orientationMode: 'auto' }
    ],
    options: { margin: 0.05, gap: 0.05, autoRotate: true },
    impossible: 0
  },
  {
    name: 'locked-orientation-no-rotation',
    items: [
      { width: 2, height: 3, quantity: 3, orientationMode: 'portrait' },
      { width: 3, height: 2, quantity: 2, orientationMode: 'landscape' }
    ],
    options: { margin: 0, gap: 0, autoRotate: true },
    impossible: 0,
    expectNoRotation: true
  },
  {
    name: 'oversize-item-is-impossible',
    items: [{ width: 6.1, height: 4, quantity: 2, orientationMode: 'auto' }],
    options: { margin: 0, gap: 0, autoRotate: true },
    sheets: 0,
    impossible: 2
  }
];

for (const fixture of fixtures) {
  const first = packPackage(fixture.items, fixture.options);
  const second = packPackage(fixture.items, fixture.options);
  assert.deepStrictEqual(second, first, `${fixture.name}: layout must be deterministic`);
  assertLayoutInvariants(first, fixture.items, fixture.options, fixture.name);
  if (fixture.sheets !== undefined) assert.strictEqual(first.sheets.length, fixture.sheets, `${fixture.name}: unexpected sheet count`);
  if (fixture.impossible !== undefined) assert.strictEqual(first.impossible.length, fixture.impossible, `${fixture.name}: unexpected impossible count`);
  if (fixture.expectNoRotation) assert.strictEqual(first.rotatedPhotos, 0, `${fixture.name}: locked orientation items must not rotate`);
}

// Fixed deterministic stress matrix: exercises many package combinations without random/flaky inputs.
const widths = [0.75, 1, 1.25, 1.5, 2, 2.5, 3];
const heights = [0.75, 1, 1.5, 2, 2.5, 3];
let stressCases = 0;
for (let i = 0; i < 40; i += 1) {
  const items = [];
  const itemCount = 1 + (i % 4);
  for (let j = 0; j < itemCount; j += 1) {
    items.push({
      width: widths[(i + j * 2) % widths.length],
      height: heights[(i * 3 + j) % heights.length],
      quantity: 1 + ((i + j * 5) % 9),
      orientationMode: ['auto', 'portrait', 'landscape'][(i + j) % 3]
    });
  }
  const options = {
    margin: [0, 0.03, 0.05, 0.1][i % 4],
    gap: [0, 0.02, 0.05][i % 3],
    autoRotate: i % 5 !== 0
  };
  const layout = packPackage(items, options);
  assertLayoutInvariants(layout, items, options, `stress-${i + 1}`);
  assert.deepStrictEqual(packPackage(items, options), layout, `stress-${i + 1}: deterministic replay mismatch`);
  stressCases += 1;
}

// Preview/print pipeline must consume the same layout source and preserve the fixed 4x6/300-DPI raster contract.
const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
assert.match(renderer, /function getLayout\(\)[\s\S]*return calculateLayout\(state\.items/);
assert.match(renderer, /function renderPrintRaster\(\)[\s\S]*const layout = getLayout\(\)/);
assert.match(renderer, /function renderPrintPreview\(\)[\s\S]*const layout = getLayout\(\)/);
assert.match(renderer, /const dpi = 300;[\s\S]{0,180}width: 6 \* dpi, height: 4 \* dpi/);
assert.match(renderer, /Math\.round\(\(layout\.margin \+ placement\.x\) \* dpi\)/);
assert.match(renderer, /Math\.round\(placement\.w \* dpi\)/);

console.log(`PASS: v0.12.92 package/layout regression foundation (${fixtures.length} named fixtures + ${stressCases} deterministic stress cases)`);

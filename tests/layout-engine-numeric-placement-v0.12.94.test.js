const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { packPackage } = require('../src/layout/layout-engine');

function countPlaced(layout) {
  return layout.sheets.reduce((sum, sheet) => sum + sheet.placed.length, 0);
}

function assertNoOverlap(layout, label) {
  const eps = 1e-8;
  for (const [sheetIndex, sheet] of layout.sheets.entries()) {
    for (let i = 0; i < sheet.placed.length; i += 1) {
      const a = sheet.placed[i];
      for (let j = i + 1; j < sheet.placed.length; j += 1) {
        const b = sheet.placed[j];
        const separated =
          a.x + a.w <= b.x + eps ||
          b.x + b.w <= a.x + eps ||
          a.y + a.h <= b.y + eps ||
          b.y + b.h <= a.y + eps;
        assert.ok(separated, `${label}: overlap on sheet ${sheetIndex + 1}`);
      }
    }
  }
}

const regressionCases = [
  {
    name: 'realistic-1x1-1p5x1p5-2x2-mixed-package',
    items: [
      { width: 1, height: 1, quantity: 8, orientationMode: 'auto' },
      { width: 1.5, height: 1.5, quantity: 5, orientationMode: 'auto' },
      { width: 2, height: 2, quantity: 4, orientationMode: 'auto' }
    ],
    options: { margin: 0.05, gap: 0.05, autoRotate: true },
    expectedSheets: 2
  },
  {
    name: 'mixed-strips-fit-in-two-sheets',
    items: [
      { width: 0.6, height: 1.4, quantity: 12, orientationMode: 'portrait' },
      { width: 2.25, height: 0.4, quantity: 11, orientationMode: 'portrait' },
      { width: 3.25, height: 0.75, quantity: 6, orientationMode: 'portrait' },
      { width: 1.2, height: 1, quantity: 1, orientationMode: 'portrait' }
    ],
    options: { margin: 0.05, gap: 0.03, autoRotate: true },
    expectedSheets: 2
  },
  {
    name: 'small-mixed-package-fit-in-two-sheets',
    items: [
      { width: 0.75, height: 0.4, quantity: 8, orientationMode: 'portrait' },
      { width: 0.5, height: 0.75, quantity: 10, orientationMode: 'auto' },
      { width: 1.5, height: 2, quantity: 1, orientationMode: 'auto' },
      { width: 0.75, height: 3, quantity: 9, orientationMode: 'auto' },
      { width: 1.25, height: 0.6, quantity: 12, orientationMode: 'auto' }
    ],
    options: { margin: 0.05, gap: 0.03, autoRotate: false },
    expectedSheets: 2
  }
];

for (const fixture of regressionCases) {
  const layout = packPackage(fixture.items, fixture.options);
  const replay = packPackage(fixture.items, fixture.options);
  const requested = fixture.items.reduce((sum, item) => sum + item.quantity, 0);
  assert.deepStrictEqual(replay, layout, `${fixture.name}: layout must remain deterministic`);
  assert.strictEqual(layout.impossible.length, 0, `${fixture.name}: all requested photos should fit across sheets`);
  assert.strictEqual(countPlaced(layout), requested, `${fixture.name}: every requested copy must be placed exactly once`);
  assert.strictEqual(layout.sheets.length, fixture.expectedSheets, `${fixture.name}: numeric cross-sheet ordering should avoid an unnecessary sheet`);
  assertNoOverlap(layout, fixture.name);
}

const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'layout', 'layout-engine.js'), 'utf8');
assert.match(source, /function compareScoreVectors\(a, b\)/, 'numeric score-vector comparator must be explicit');
assert.match(source, /compareScoreVectors\(key, best\.key\) < 0/, 'cross-sheet selection must use numeric score comparison');
assert.doesNotMatch(source, /key\.join\(["']?,["']?\)\s*</, 'cross-sheet ordering must never compare serialized score strings');

console.log('PASS: v0.12.94 numeric cross-sheet placement hardening');

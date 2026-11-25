const assert = require("assert");
const { packPackage } = require("../src/layout/layout-engine");

const four = packPackage(
  [{ width: 3, height: 2, quantity: 4 }],
  { margin: 0, gap: 0, autoRotate: true }
);

assert.strictEqual(four.totalPhotos, 4);
assert.strictEqual(four.impossible.length, 0);
assert.strictEqual(
  four.sheets.reduce((sum, sheet) => sum + sheet.placed.length, 0),
  4
);
assert.ok(four.rotatedPhotos >= 0 && four.rotatedPhotos <= 4);

const mixed = packPackage(
  [
    { width: 2, height: 2, quantity: 2 },
    { width: 1, height: 1, quantity: 8 }
  ],
  { margin: 0.05, gap: 0.05, autoRotate: true }
);

assert.strictEqual(mixed.totalPhotos, 10);
assert.strictEqual(mixed.impossible.length, 0);
assert.strictEqual(
  mixed.sheets.reduce((sum, sheet) => sum + sheet.placed.length, 0),
  10
);

const noRotate = packPackage(
  [{ width: 3, height: 2, quantity: 3 }],
  { margin: 0, gap: 0, autoRotate: false }
);

assert.strictEqual(noRotate.rotatedPhotos, 0);
assert.strictEqual(noRotate.totalPhotos, 3);
assert.strictEqual(noRotate.impossible.length, 0);

console.log("PASS: layout engine smoke tests");


const autoRotateRegression = packPackage(
  [{ width: 3, height: 2, quantity: 5 }],
  { margin: 0, gap: 0, autoRotate: true }
);
assert.strictEqual(autoRotateRegression.sheets.length, 2);
assert.strictEqual(autoRotateRegression.rotatedPhotos, 0);
assert.strictEqual(
  autoRotateRegression.sheets.reduce((sum, sheet) => sum + sheet.placed.length, 0),
  5
);

const smartCase = packPackage(
  [{ width: 3, height: 2, quantity: 5 }],
  { margin: 0.05, gap: 0.05, autoRotate: true }
);
assert.strictEqual(smartCase.sheets.length, 3);
assert.strictEqual(smartCase.rotatedPhotos, 5);
assert.ok(smartCase.sheets.every(sheet =>
  sheet.placed.every(p => p.layoutRotated === true)
));

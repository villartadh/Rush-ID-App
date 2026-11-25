const assert = require("assert");
const { ID_TEMPLATES } = require("../src/core/id-templates.js");

assert.ok(ID_TEMPLATES.length >= 8);
assert.strictEqual(ID_TEMPLATES.find(t => t.id === "one-inch").widthIn, 1);
assert.strictEqual(ID_TEMPLATES.find(t => t.id === "two-inch").heightIn, 2);

const passport = ID_TEMPLATES.find(t => t.id === "passport-35x45");
assert.ok(passport);
assert.ok(Math.abs(passport.widthIn - (35 / 25.4)) < 1e-10);
assert.ok(Math.abs(passport.heightIn - (45 / 25.4)) < 1e-10);

for (const t of ID_TEMPLATES) {
  assert.ok(t.name && t.id);
  assert.ok(t.widthIn > 0 && t.heightIn > 0);
}

console.log("PASS: ID template registry tests");

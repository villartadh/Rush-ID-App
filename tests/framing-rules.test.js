const assert = require('assert');
const { buildFramingRules, DEFAULT_RULES } = require('../src/photo/framing-rules');
const { IDTemplate } = require('../src/domain/IDTemplate');

const generic = buildFramingRules();
assert.deepStrictEqual(generic.profile, DEFAULT_RULES.profile);
assert.strictEqual(generic.dpi, 300);

const template = new IDTemplate({ id: 'custom-rule', name: 'Rule Test', widthIn: 2, heightIn: 3, framing: { targetEyeLine: 0.42, maxRollDeg: 4 } });
const rules = buildFramingRules(template);
assert.strictEqual(rules.targetEyeLine, 0.42);
assert.strictEqual(rules.maxRollDeg, 4);
assert.ok(rules.headRatioMin < rules.headRatioMax);
console.log('PASS: framing rules template contract');

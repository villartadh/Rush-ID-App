const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { IDTemplateRegistry } = require('../src/domain/IDTemplateRegistry.js');
const { ID_TEMPLATES } = require('../src/core/id-templates.js');
const { IDTemplate } = require('../src/domain/IDTemplate.js');

const registry = new IDTemplateRegistry(ID_TEMPLATES);
assert.ok(registry.list().length >= 8);
assert.ok(registry.validate('two-inch'));
assert.strictEqual(registry.get('missing'), null);
assert.deepStrictEqual(registry.categories(), ['Common', 'Passport / Travel', 'Metric']);
assert.ok(registry.byCategory().get('Metric').some(t => t.id === 'three-by-four-cm'));
assert.strictEqual(registry.get('two-inch').orientation, 'square');
assert.strictEqual(registry.get('three-by-four-cm').orientation, 'portrait');
assert.ok(registry.get('passport-35x45').advisory);
assert.match(registry.get('passport-35x45').description, /verify/i);
assert.throws(() => new IDTemplate({ id: 'bad', widthIn: 0, heightIn: 1 }), /positive dimensions/);

const preload = fs.readFileSync(path.join(__dirname, '..', 'src', 'preload.js'), 'utf8');
const renderer = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer.js'), 'utf8');
assert.match(preload, /IDTemplateRegistry/);
assert.match(preload, /listIDTemplates/);
assert.match(renderer, /window\.RushIDAPI\.listIDTemplates/);
assert.match(renderer, /optgroup/);

console.log('PASS: v0.12.26 data-driven ID template registry contracts');

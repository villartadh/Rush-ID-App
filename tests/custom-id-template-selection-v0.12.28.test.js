const assert = require('assert');
const fs = require('fs');
const path = require('path');
const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer.js'), 'utf8');

assert(source.includes('select.value = target;'), 'Template registry should explicitly select the requested template.');
assert(source.includes('if (select.value !== target && target !== "custom")'), 'Template selection should verify the DOM selection.');
assert(source.includes('if (!templateSelect || templateSelect.value !== template.id)'), 'Saving a custom template should verify that it became selected.');
assert(source.includes('builder.open = true'), 'Custom template builder should remain/open after custom template creation.');
assert(source.includes('$("template").value === "custom"'), 'Selecting one-time custom size should open the custom template builder.');
console.log('PASS: v0.12.28 custom template selection regression contract');

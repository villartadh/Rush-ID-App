const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src', 'styles.css'), 'utf8');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(renderer.includes('let customTemplateEditingId = null;'), 'Custom template flow should track explicit edit mode.');
assert(renderer.includes('function startNewCustomTemplate()'), 'A New Template action should create explicit new-template mode.');
assert(renderer.includes('A custom template named'), 'Duplicate custom template names should be rejected instead of silently overwriting another template.');
assert(renderer.includes('const editing = customTemplateEditingId ? templates.find(item => item.id === customTemplateEditingId) : null;'), 'Save should update only the explicitly edited template.');
assert(renderer.includes('function getCustomTemplateDraft()'), 'Package should support a live unsaved custom-template draft.');
assert(!renderer.includes('renderOrientationPreview();') && renderer.includes('renderFramingWorkspace();') && renderer.includes('renderPackageTemplateSummary();'), 'Custom-template field edits should progressively update the authoritative framing workspace and Step 3 summary without a redundant orientation preview.');
assert(renderer.includes('function renderPackageTemplateSummary()'), 'Step 3 should explicitly reflect the selected ID template.');
assert(renderer.includes('renderPackageTemplateSummary();'), 'Main rendering should keep Step 3 template state synchronized.');
assert(html.includes('id="newCustomTemplate"'), 'Custom template UI should expose a New Template action.');
assert(html.includes('id="packageTemplateSummary"'), 'Package should contain the selected ID summary.');
assert(css.includes('.step3IDSummary'), 'Package ID summary should have dedicated responsive styling.');
console.log('PASS: v0.12.32 custom template flow, progressive preview, and Package synchronization contract');

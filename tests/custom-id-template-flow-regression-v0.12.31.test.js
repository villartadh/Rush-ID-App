const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
function assert(condition, message) { if (!condition) throw new Error(message); }
assert(renderer.includes('function getActiveIDTemplate()'), 'Workflow should have one active ID-template source for saved templates and drafts.');
assert(renderer.includes('const draft = getCustomTemplateDraft();') && renderer.includes('const template = draft || selectedTemplate();'), 'Step 3 should display the live custom-template draft when editing.');
assert(renderer.includes('const template = getActiveIDTemplate();\n    const templateName'), 'Package creation should use the active template, including an unsaved custom draft.');
assert(renderer.includes('template: template ? {'), 'Job snapshots should retain the active template definition.');
assert(renderer.includes('templateSelect.value = "custom";'), 'New custom template mode must detach from the previously selected custom template.');
assert(renderer.includes('if (draft) useSelectedTemplate();'), 'Custom template dimension edits should update the ID setup dimensions progressively.');
assert(renderer.includes('if (selectedTemplate()) useSelectedTemplate();'), 'Changing a saved template should immediately apply its physical dimensions.');
console.log('PASS: v0.12.31 custom template state-flow regression contract');

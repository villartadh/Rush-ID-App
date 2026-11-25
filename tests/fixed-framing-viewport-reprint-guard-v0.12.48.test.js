const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'src', 'renderer.js'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'src', 'styles.css'), 'utf8');
const ui = fs.readFileSync(path.join(root, 'src', 'ui.css'), 'utf8');

// The Step 3 host owns a stable height. Canvas content no longer determines
// the host's layout dimensions, breaking the old render/layout feedback loop.
for (const css of [styles, ui]) {
  assert(css.includes('.framingCanvasStage { height:clamp(360px,52vh,620px); min-height:0;'));
  assert(css.includes('contain:layout paint;'));
  assert(css.includes('.framingCanvasStage canvas { display:block; flex:0 0 auto; max-width:none; max-height:none;'));
}

// Renderer sizes the canvas from the stage bounding box only. Editor zoom,
// pan, and rotation are not inputs to viewport sizing.
const workspace = renderer.match(/function renderFramingWorkspace\(\) \{[\s\S]*?\n\}/)?.[0] || '';
assert(workspace.includes('const stageRect = stage?.getBoundingClientRect?.();'));
assert(workspace.includes('const stageW ='));
assert(workspace.includes('const stageH ='));
assert(workspace.includes('"FRAMING_VIEWPORT"'));
const sizingPrefix = workspace.slice(0, workspace.indexOf('state.showGuides'));
assert(!sizingPrefix.includes('state.editor.zoom'));
assert(!sizingPrefix.includes('state.editor.rotation'));
assert(!sizingPrefix.includes('state.editor.offsetX'));
assert(!sizingPrefix.includes('state.editor.offsetY'));

// Reprint has a runtime guard: Step 4 cannot be entered until Step 3 review
// has actually completed, even if another UI path tries to open Step 4.
assert(renderer.includes('reprintReviewPending: false'));
assert(renderer.includes('if (n === 4 && state.reprintReviewPending)'));
assert(renderer.includes('Direct Step 4 entry blocked until restored reprint is reviewed in Step 3'));
assert(renderer.includes('state.reprintReviewPending = true;'));
assert(renderer.includes('if (n === 3 && state.reprintReviewPending)'));
assert(renderer.includes('state.reprintReviewPending = false;'));

// Preserve the v0.12.47 visible blocking preview error and Step 3 routing.
assert(renderer.includes('The restored package has no printable 4×6 sheet.'));
assert(renderer.includes('enterWorkflowStep(3, { allowLocked: true });'));

// A historical custom/deleted template can still restore its saved physical
// dimensions for Step 3 instead of producing an empty framing viewport.
assert(renderer.includes('Saved ID template is unavailable; restored saved dimensions as a one-time custom size'));
assert(renderer.includes('const width = template ? Number(template.widthIn) : Number($("width")?.value || 0);'));

console.log('PASS: v0.12.48 fixed Step 3 viewport and reprint review guard');

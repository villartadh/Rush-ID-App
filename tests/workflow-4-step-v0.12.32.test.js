const fs = require("fs");
const path = require("path");
const assert = require("assert");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "src", "index.html"), "utf8");
const renderer = fs.readFileSync(path.join(root, "src", "renderer.js"), "utf8");
const workflow = require(path.join(root, "src", "core", "workflow-state.js"));

assert.strictEqual(workflow.WORKFLOW_STEPS.length, 4, "workflow must have exactly 4 steps");
assert.deepStrictEqual(workflow.WORKFLOW_STEPS.map(x => x.label), ["Photo", "Review", "Package", "Print"]);
for (let i = 1; i <= 4; i++) {
  assert(html.includes(`data-step=\"${i}\"`), `workflow step ${i} missing`);
  assert(html.includes(`data-step-nav=\"${i}\"`), `workflow nav ${i} missing`);
}
assert(!html.includes('data-step-nav="5"'), "step 5 must not exist");
assert(!html.includes('STEP 5 OF 5'), "5-step label must not remain");
assert(html.includes('id="customTemplateBuilder"'), "custom template builder must be in package step");
const packageSection = html.slice(html.indexOf('data-step="3"'), html.indexOf('data-step="4"'));
assert(packageSection.includes('id="template"'), "template selector must be in package step");
assert(packageSection.includes('id="customTemplateBuilder"'), "custom template manager must be in package step");
assert(renderer.includes('if (n === 4) { updatePrintValidation(); renderPrintPreview(); }'), "step 4 must be print");
assert(renderer.includes('$("step3Continue")'), "package continue control must exist");
assert(renderer.includes('$("step4Back")'), "print back control must exist");
console.log("PASS: v0.12.32 four-step workflow contract");

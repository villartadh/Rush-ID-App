const fs = require("fs");
const path = require("path");
const assert = require("assert");
const root = path.join(__dirname, "..");
const renderer = fs.readFileSync(path.join(root, "src", "renderer.js"), "utf8");

assert(
  renderer.includes('if (!builder?.open || ($("template")?.value !== "custom" && !editingSelectedCustom)) return null;'),
  "A stale open custom-template builder must not override a newly selected built-in template."
);
assert(
  renderer.includes('invalidateFrom(3);') && !renderer.includes('if (selectedTemplate()) useSelectedTemplate();\n  invalidateFrom(2);'),
  "Selecting a template must invalidate Package/Print state without navigating the operator back to Review."
);
assert(
  renderer.includes('const selectedValue = $("template").value;') && renderer.includes('if (builder) builder.open = false;'),
  "Selecting a built-in/saved template must detach the custom draft UI state."
);
assert(
  renderer.includes('$("photoOrientation").addEventListener("change", () => {') &&
  renderer.includes('syncOrientationCards();') && !renderer.includes('renderOrientationPreview();') && renderer.includes('renderFramingWorkspace();') && renderer.includes('renderPackageTemplateSummary();') && renderer.includes('invalidateFrom(3);'),
  "Orientation changes must refresh the orientation cards, framing workspace, package summary, and downstream invalidation."
);
assert(
  renderer.includes('if (n === 3) {') && renderer.includes('renderFramingWorkspace();') && renderer.includes('renderPackageTemplateSummary();'),
  "Returning to Package must resynchronize template and framing workspace state."
);
console.log("PASS: v0.12.33 built-in template selection and framing workspace synchronization contract");

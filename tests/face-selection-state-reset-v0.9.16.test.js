const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "src/index.html"), "utf8");
const renderer = fs.readFileSync(path.join(root, "src/renderer.js"), "utf8");
if (!html.includes('id="faceCandidatePanel"') || !html.includes('id="faceCandidate"')) throw new Error("Multi-face candidate selector UI missing.");
for (const token of ["function resetFaceDetectionState", "function populateFaceCandidates", "function applyFaceCandidate", "Face candidate selected by operator", 'resetFaceDetectionState("Photo loaded.']) {
  if (!renderer.includes(token)) throw new Error(`Face selection/state reset token missing: ${token}`);
}
if (!renderer.includes('$("faceCandidate").addEventListener("change"')) throw new Error("Face candidate change handler missing.");
console.log("PASS: v0.9.16 face selection and new-photo state reset contract");

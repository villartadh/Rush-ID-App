const fs = require("fs");
const path = require("path");
const py = fs.readFileSync(path.join(__dirname, "..", "tools", "face-detector-haar.py"), "utf8");
for (const token of [
  "haar-multipass-0.9.14",
  "def candidate_geometry",
  "strong_overlap",
  "center_near",
  "dominant_near",
  "candidateConsolidation",
  "mergePairs",
  "duplicateMergeCount"
]) {
  if (!py.includes(token)) throw new Error(`Legacy v0.9.14 consolidation fallback missing: ${token}`);
}
console.log("PASS: legacy v0.9.14 Haar consolidation fallback preserved");

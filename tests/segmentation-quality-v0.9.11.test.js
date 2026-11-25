const fs = require("fs");
const path = require("path");
const py = fs.readFileSync(path.join(__dirname, "..", "tools", "background-remove.py"), "utf8");
for (const token of ["rawHeuristicScore", "reviewRequired", "reviewReasons", "qualityScoreMeaning", "min(79,raw)", "grabcut-local-0.9.18"]) {
  if (!py.includes(token)) throw new Error(`v0.9.13 segmentation review/fallback contract missing: ${token}`);
}
console.log("PASS: v0.9.13 segmentation review/fallback contract");

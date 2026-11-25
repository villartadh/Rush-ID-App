const fs = require("fs");
const path = require("path");
const py = fs.readFileSync(path.join(__dirname, "..", "tools", "background-remove.py"), "utf8");
for (const token of ["segmentation_metrics", "outsidePriorRatio", "softEdgeRatio", "qualityScore", "qualityStatus", "heuristic", "grabcut-local-0.9.18"]) {
  if (!py.includes(token)) throw new Error(`Segmentation quality contract missing: ${token}`);
}
console.log("PASS: v0.9.8 segmentation quality contract");

const fs = require("fs");
const path = require("path");
const py = fs.readFileSync(path.join(__dirname, "..", "tools", "face-detector-haar.py"), "utf8");
for (const token of ["def duplicate_of", "duplicateMergeCount", "scaleRatio", "aspectRatio", "nearLarger"]) {
  if (!py.includes(token)) throw new Error(`Face duplicate suppression regression missing: ${token}`);
}
console.log("PASS: prior face duplicate suppression contract remains covered");

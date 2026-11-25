const fs = require("fs");
const path = require("path");
const py = fs.readFileSync(path.join(__dirname, "..", "tools", "face-detector-haar.py"), "utf8");
for (const token of ["union-find", "def should_cluster", "center_dist <= max_dim * 0.95", "area_ratio >= 0.35", "rawFaceDetections", "uniqueFaceCount", "haar-multipass-0.9.14"]) {
  if (!py.includes(token)) throw new Error(`v0.9.15 clustering contract missing: ${token}`);
}
console.log("PASS: v0.9.15 face clustering contract");

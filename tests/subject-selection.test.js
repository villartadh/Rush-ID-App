const fs = require("fs");
const path = require("path");
const py = fs.readFileSync(path.join(__dirname, "..", "tools", "face-detector.py"), "utf8");
for (const token of ["rawFaceDetections", "uniqueFaceCount", "clusterCount", "subject_score", "detectorVersion"]) {
  if (!py.includes(token)) throw new Error(`Subject-selection contract missing: ${token}`);
}
console.log("PASS: v0.9.8 subject selection and face clustering contract");

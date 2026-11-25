const fs = require("fs");
const path = require("path");
const py = fs.readFileSync(path.join(__dirname, "..", "tools", "face-detector-haar.py"), "utf8");
if (!py.includes("area_ratio")) throw new Error("Area-aware face clustering missing.");
if (!py.includes("clusterCount")) throw new Error("Cluster count telemetry missing.");
if (!py.includes("haar-multipass-0.9.14")) throw new Error("Legacy Haar fallback missing.");
console.log("PASS: face clustering regression");

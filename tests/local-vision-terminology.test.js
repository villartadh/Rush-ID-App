const fs = require("fs");
const path = require("path");
const s = fs.readFileSync(path.join(__dirname, "..", "src", "renderer.js"), "utf8");
if (s.includes("Local AI:")) throw new Error("Classical vision pipeline must not be labeled Local AI.");
if (!s.includes("Local Vision:")) throw new Error("Local Vision status label missing.");
if (!s.includes("Visual review recommended.")) throw new Error("Segmentation review warning missing.");
console.log("PASS: local vision terminology + segmentation review UI");

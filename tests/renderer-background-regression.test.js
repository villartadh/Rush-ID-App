const fs = require("fs");
const path = require("path");
const s = fs.readFileSync(path.join(__dirname, "..", "src", "renderer.js"), "utf8");
if (!s.includes("const quality = result.segmentationQuality || null;")) throw new Error("Background quality variable is not declared before use.");
if (s.includes("quality?.qualityStatus") && s.indexOf("quality?.qualityStatus") < s.indexOf("const quality = result.segmentationQuality || null;")) throw new Error("Quality variable is referenced before declaration.");
console.log("PASS: background renderer quality-state regression");

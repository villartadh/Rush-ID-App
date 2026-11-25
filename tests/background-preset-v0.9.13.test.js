const fs = require("fs");
const path = require("path");
const renderer = fs.readFileSync(path.join(__dirname, "..", "src", "renderer.js"), "utf8");
for (const token of [
  'if (state.backgroundMode === "white") color = "#ffffff";',
  'if (state.backgroundMode === "lightblue") color = "#dcecff";',
  'if (state.backgroundMode === "lightgray") color = "#e9edf1";',
]) {
  if (!renderer.includes(token)) throw new Error(`Background preset mapping missing: ${token}`);
}
console.log("PASS: v0.9.13 background preset color contract");

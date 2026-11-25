const fs=require("fs"),path=require("path"),assert=require("assert");
const renderer=fs.readFileSync(path.join(__dirname,"..","src","renderer.js"),"utf8");
const preload=fs.readFileSync(path.join(__dirname,"..","src","preload.js"),"utf8");
const html=fs.readFileSync(path.join(__dirname,"..","src","index.html"),"utf8");
assert.match(renderer,/evaluateFramingQuality/); assert.match(renderer,/renderFramingQuality/); assert.match(preload,/evaluateFramingQuality/); assert.match(html,/id="framingQuality"/); assert.match(html,/appVersionLabel/);
console.log("PASS: framing quality renderer integration tests");

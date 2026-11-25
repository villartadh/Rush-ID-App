const fs=require("fs"),path=require("path"),assert=require("assert");
const s=fs.readFileSync(path.join(__dirname,"..","tools","background-remove.js"),"utf8");
const py=fs.readFileSync(path.join(__dirname,"..","tools","background-remove.py"),"utf8");
assert(s.includes(".face-engine"),"background processor must prefer the bundled local face-engine Python");
assert(s.includes("--input") && s.includes("--output"),"background processor must use file-based IPC");
assert(s.includes("child.on(\"error\""),"child process error handler missing");
assert(py.includes("--input") && py.includes("--output"),"python processor file IPC missing");
assert(!s.includes("child.stdin.end(buffer)"),"background processor must not stream image through stdin");
console.log("PASS: background removal process stability test");

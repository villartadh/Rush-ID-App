const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");
const os = require("os");

function localPythonPath() {
  const root = path.resolve(__dirname, "..");
  return process.platform === "win32" ? path.join(root, ".face-engine", "Scripts", "python.exe") : path.join(root, ".face-engine", "bin", "python");
}
function pythonCandidates() {
  const local = localPythonPath();
  return process.platform === "win32" ? [local, "py", "python"] : [local, "python3", "python"];
}
function modelPath() {
  const root = path.resolve(__dirname, "..");
  return path.join(root, ".face-engine", "models", "modnet-photographic.onnx");
}
function removeBackgroundFromBuffer(buffer, options = {}) {
  return new Promise((resolve) => {
    const script = path.join(__dirname, "background-remove.py");
    const helper = path.join(__dirname, "modnet_matting.py");
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "rush-id-bg-"));
    const inputPath = path.join(tempRoot, "input.bin");
    const outputPath = path.join(tempRoot, "result.json");
    const editsPath = path.join(tempRoot, "matte-edits.json");
    fs.writeFileSync(inputPath, buffer);
    // Python imports helpers from the script directory. Keep a local copy in the
    // temporary workspace so execution is deterministic when launched by Python.
    fs.copyFileSync(helper, path.join(tempRoot, "modnet_matting.py"));
    const args = [script, "--input", inputPath, "--output", outputPath,
      "--mode", String(options.mode || "white"), "--color", String(options.color || "#ffffff"),
      "--iterations", String(options.iterations || 3), "--model", modelPath(),
      "--engine", String(options.engine || "modnet"),
      "--edge-cleanup", String(options.edgeCleanup ?? 0.5),
      "--protect-subject-core", String(options.protectSubjectCore === false ? "false" : "true")];
    if (Array.isArray(options.matteEdits) && options.matteEdits.length) {
      fs.writeFileSync(editsPath, JSON.stringify(options.matteEdits), "utf8");
      args.push("--matte-edits", editsPath);
    }
    if (options.maxSide !== undefined) args.push("--max-side", String(options.maxSide));
    if (options.face) args.push("--face", JSON.stringify(options.face));
    let settled=false, child=null, candidateIndex=0, stderr="";
    const startedAt=Date.now();
    const timeout=setTimeout(()=>finish({ok:false,error:"Local background processing timed out after 120 seconds. The image was preserved and no application crash occurred."}),120000);
    function cleanup(){ try{fs.rmSync(tempRoot,{recursive:true,force:true});}catch{} }
    function finish(result){ if(settled)return; settled=true; clearTimeout(timeout); if(child){try{child.kill();}catch{}} cleanup(); resolve(result); }
    function trySpawn(){
      const candidates=pythonCandidates();
      if(candidateIndex>=candidates.length){finish({ok:false,error:"Local Python environment was not found. Run tools\\install-face-engine.ps1 first."});return;}
      const exe=candidates[candidateIndex++]; stderr=""; let failedToStart=false;
      try{child=spawn(exe,args,{windowsHide:true,cwd:tempRoot});}catch{trySpawn();return;}
      child.stderr.on("data",c=>stderr+=c.toString()); child.stdout.on("data",()=>{});
      child.on("error",err=>{if(err.code==="ENOENT"){failedToStart=true;trySpawn();return;}finish({ok:false,error:err.message||String(err)});});
      child.on("close",code=>{if(settled||failedToStart)return; if(code!==0){finish({ok:false,error:stderr.trim()||`Background processor exited with code ${code}.`});return;} try{const result=JSON.parse(fs.readFileSync(outputPath,"utf8")); result.processingMs=result.processingMs||Date.now()-startedAt; finish(result);}catch(error){finish({ok:false,error:stderr.trim()||`Background processor produced no valid result: ${error.message}`});}});
    }
    trySpawn();
  });
}
module.exports={removeBackgroundFromBuffer,localPythonPath,modelPath};

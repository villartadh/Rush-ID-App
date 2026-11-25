const assert=require('assert');const fs=require('fs');const path=require('path');
const R=path.resolve(__dirname,'..');const s=fs.readFileSync(path.join(R,'tools/bootstrap-launch.ps1'),'utf8');
for(const token of [
 'function Invoke-NativeLogged',
 "$previousErrorActionPreference = $ErrorActionPreference",
 "$ErrorActionPreference = 'Continue'",
 '& $FilePath @Arguments 2>&1',
 '$nativeExitCode = $LASTEXITCODE',
 '$ErrorActionPreference = $previousErrorActionPreference',
 "$exitCode = Invoke-NativeLogged $npm.Source @('install')",
 "$exitCode = Invoke-NativeLogged $npm.Source @('run','check:runtime')",
 "$exitCode = Invoke-NativeLogged $npm.Source @('run','electron:install')",
 "$exitCode = Invoke-NativeLogged $npm.Source @('run','pilot:preflight')",
 "Invoke-NativeLogged 'powershell.exe'",
 'Invoke-NativeLogged $winget.Source'
]) assert(s.includes(token),`bootstrap missing ${token}`);
for(const forbidden of [
 '& $npm.Source install 2>&1',
 '& $npm.Source run check:runtime 2>&1',
 '& $npm.Source run electron:install 2>&1',
 '& $npm.Source run pilot:preflight 2>&1'
]) assert(!s.includes(forbidden),`direct native stderr pipeline must not remain: ${forbidden}`);
assert(/if \(\$exitCode -ne 0\) \{ throw "npm install failed with exit code \$exitCode" \}/.test(s));
console.log('PASS BOOT-112-001: native stderr is logged without becoming bootstrap failure; non-zero native exit codes still fail closed.');

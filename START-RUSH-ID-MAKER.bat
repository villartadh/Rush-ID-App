@echo off
setlocal
set "ROOT=%~dp0"
set "BOOTSTRAP=%ROOT%tools\bootstrap-launch.ps1"

if not exist "%BOOTSTRAP%" (
  echo [Rush ID Maker] Missing bootstrap helper: %BOOTSTRAP%
  pause
  exit /b 1
)

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%BOOTSTRAP%"
set "EXITCODE=%ERRORLEVEL%"
if not "%EXITCODE%"=="0" (
  echo.
  echo [Rush ID Maker] Startup failed. See the bootstrap log shown above.
  pause
)
exit /b %EXITCODE%

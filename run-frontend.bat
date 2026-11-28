@echo off
cd /d "%~dp0frontend"
if not exist "node_modules\.bin\vite.cmd" (
  echo Installing frontend dependencies, this can take a few minutes...
  call npm install
)
call npm run dev
pause

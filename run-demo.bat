@echo off
REM Viva / demo: builds the website, serves it on port 4173 and opens a public https link with Cloudflare.
REM Start run-backend.bat FIRST and wait for "Started AgriSaathiApplication".
REM Needs cloudflared once:  winget install --id Cloudflare.cloudflared
cd /d "%~dp0frontend"
call npm install
call npm run build
start "AgriSaathi website" cmd /k npx vite preview
timeout /t 6 /nobreak >nul
echo.
echo Your public link is the https://....trycloudflare.com line below. Keep this window open.
echo.
cloudflared tunnel --url http://localhost:4173
pause

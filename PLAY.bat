@echo off
title Kurds vs Zombies
cd /d "%~dp0"
where node >nul 2>nul || (echo Please install Node.js from https://nodejs.org and try again. & pause & exit /b 1)
if not exist "%~dp0node_modules\wrangler" (echo First start: getting the server parts, this takes a minute... & call npm install --no-audit --no-fund)
node tools\start.mjs --open
pause

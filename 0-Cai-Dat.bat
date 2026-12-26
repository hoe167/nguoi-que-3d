@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Chua co Node.js. Cai ban LTS o https://nodejs.org roi chay lai. & pause & exit /b 1)
node scripts\cai-dat.mjs
pause

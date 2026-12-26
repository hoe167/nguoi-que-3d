@echo off
chcp 65001 >nul
cd /d "%~dp0"
dir /b tap
set /p T=Ten tap: 
call npm.cmd run lam -- %T% --nhap
if exist "output\%T%\%T%-nhap.mp4" start "" "output\%T%\%T%-nhap.mp4"
pause

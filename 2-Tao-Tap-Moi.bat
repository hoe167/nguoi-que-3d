@echo off
chcp 65001 >nul
cd /d "%~dp0"
set /p T=Ten tap moi (chu thuong khong dau, vi du vi-sao-bien-man): 
call npm.cmd run tap-moi -- %T%
pause

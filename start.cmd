@echo off
chcp 65001 > nul
title 家常 - 全家的私房菜单
cd /d "%~dp0"
where node > nul 2> nul
if errorlevel 1 (
  echo 请先安装 Node.js 22 或更高版本：https://nodejs.org/
  pause
  exit /b 1
)
node server.mjs
pause

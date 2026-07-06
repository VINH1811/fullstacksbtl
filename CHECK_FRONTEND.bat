@echo off
chcp 65001 > nul
title Kiem tra WLPRO HRM Frontend
cd /d "%~dp0"

if not exist "node_modules" call npm install
call npm run lint
if errorlevel 1 goto :failed
call npm run build
if errorlevel 1 goto :failed
call npm run audit
if errorlevel 1 goto :failed

echo.
echo [THANH CONG] Frontend da vuot qua tat ca kiem tra.
pause
exit /b 0

:failed
echo.
echo [LOI] Kiem tra khong thanh cong. Xem loi phia tren.
pause
exit /b 1

@echo off
chcp 65001 > nul
title WLPRO HRM Premium Frontend
cd /d "%~dp0"

echo ================================================
echo       WLPRO HRM PREMIUM FRONTEND v6
echo ================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [LOI] Chua cai Node.js. Hay cai Node.js 20 hoac 22 truoc.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/2] Dang cai thu vien lan dau...
  call npm install
  if errorlevel 1 (
    echo [LOI] npm install khong thanh cong.
    pause
    exit /b 1
  )
)

echo [2/2] Dang khoi dong giao dien...
echo Truy cap: http://localhost:5173
echo Nhan Ctrl+C de dung.
echo.
call npm run dev
pause

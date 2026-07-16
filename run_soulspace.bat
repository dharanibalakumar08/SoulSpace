@echo off
title SoulSpace Launcher
color 0A
echo.
echo  =========================================
echo   🌌  SoulSpace Cosmic Sanctuary Launcher
echo  =========================================
echo.

:: ─── Step 1: MongoDB ──────────────────────────────
echo  [1/5] Starting MongoDB service...
net start MongoDB >nul 2>&1
if %errorlevel% equ 0 (
    echo         ✅ MongoDB started.
) else (
    echo         ⚠️  MongoDB auto-start skipped ^(Atlas or manual^).
)
echo.

:: ─── Step 2: Install backend deps ────────────────
echo  [2/5] Installing backend dependencies...
cd backend
call npm install
cd ..
echo         ✅ Backend deps ready.
echo.

:: ─── Step 3: Install frontend deps ───────────────
echo  [3/5] Installing frontend dependencies...
cd vanilla_frontend
call npm install
cd ..
echo         ✅ Frontend deps ready.
echo.

:: ─── Step 4: Run diagnostic ───────────────────────
echo  [4/5] Running backend diagnostic...
cd backend
node diagnose.js > ../backend_diagnose.log 2>&1
set DIAG_RESULT=%errorlevel%
cd ..
type backend_diagnose.log
echo.
if %DIAG_RESULT% neq 0 (
    echo  ❌ Backend has missing modules. Check backend_diagnose.log
    echo     Fix the errors and re-run this script.
    pause
    exit /b 1
)
echo  ✅ All backend modules OK!
echo.

:: ─── Step 5: Start servers ───────────────────────
echo  [5/5] Starting servers...
echo.
echo  Starting Backend  ^(Port 5000^)...
start "SoulSpace Backend - Port 5000" cmd /k "cd backend && node server.js"

echo  Waiting 3 seconds for backend to initialize...
timeout /t 3 /nobreak >nul

echo  Starting Frontend ^(Port 8080^)...
start "SoulSpace Frontend - Port 8080" cmd /k "cd vanilla_frontend && node_modules\.bin\http-server -p 8080"

echo  Waiting 2 seconds...
timeout /t 2 /nobreak >nul

echo  Opening browser at http://localhost:8080 ...
start "" http://localhost:8080

echo.
echo  =========================================
echo   ✅  Done! Check the two server windows.
echo  =========================================
echo.
pause

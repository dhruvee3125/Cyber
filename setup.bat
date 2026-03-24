@echo off
REM CyberWill - Quick Setup Script for Windows
REM This script helps you set up the entire CyberWill system

setlocal enabledelayedexpansion
cd /d "%~dp0"

echo.
echo ==================================================
echo CyberWill - Quick Setup (Windows)
echo ==================================================
echo.

REM Check Node.js
echo [*] Checking prerequisites...
node --version >nul 2>&1
if errorlevel 1 (
    echo [X] Node.js is not installed
    echo     Please install Node.js v16+ from https://nodejs.org
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo [✓] Node.js %NODE_VERSION%

REM Check npm
npm --version >nul 2>&1
if errorlevel 1 (
    echo [X] npm is not installed
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo [✓] npm %NPM_VERSION%

REM Check Git
git --version >nul 2>&1
if errorlevel 1 (
    echo [X] Git is not installed
    pause
    exit /b 1
)
echo [✓] Git installed

echo.
echo ==================================================
echo Setting up Backend
echo ==================================================
cd backend

if not exist ".env" (
    copy .env.example .env >nul
    echo [✓] Created .env file
    echo [!] Please update .env with your configuration
) else (
    echo [✓] .env file exists
)

echo [*] Installing backend dependencies...
call npm install
if errorlevel 1 (
    echo [X] Failed to install backend dependencies
    cd ..
    pause
    exit /b 1
)
echo [✓] Backend dependencies installed

cd ..
echo.

REM Setup Frontend
echo ==================================================
echo Setting up Frontend
echo ==================================================
cd frontend

if not exist ".env" (
    copy .env.example .env >nul
    echo [✓] Created .env file
    echo [!] Please update .env with your configuration
) else (
    echo [✓] .env file exists
)

echo [*] Installing frontend dependencies...
call npm install
if errorlevel 1 (
    echo [X] Failed to install frontend dependencies
    cd ..
    pause
    exit /b 1
)
echo [✓] Frontend dependencies installed

cd ..
echo.

REM Setup Blockchain
echo ==================================================
echo Setting up Blockchain
echo ==================================================
cd blockchain

if not exist ".env" (
    copy .env.example .env >nul
    echo [✓] Created .env file
    echo [!] Please update .env with Infura ID and Private Key
) else (
    echo [✓] .env file exists
)

echo [*] Installing blockchain dependencies...
call npm install
if errorlevel 1 (
    echo [X] Failed to install blockchain dependencies
    cd ..
    pause
    exit /b 1
)
echo [✓] Blockchain dependencies installed

echo [*] Compiling smart contracts...
call npm run compile
if errorlevel 1 (
    echo [!] Smart contract compilation - check blockchain setup
) else (
    echo [✓] Smart contracts compiled
)

cd ..
echo.

REM Summary
echo ==================================================
echo Setup Complete!
echo ==================================================
echo.

echo Next Steps:
echo.
echo 1. Update configuration files:
echo    - backend\.env     (Database, JWT, Blockchain)
echo    - frontend\.env    (API URL)
echo    - blockchain\.env  (Infura ID, Private Key)
echo.
echo 2. Start services (in separate command prompts):
echo    Prompt 1: cd backend ^&^& npm run dev
echo    Prompt 2: cd frontend ^&^& npm start
echo    Prompt 3: cd blockchain ^&^& npm test
echo.
echo 3. Access application:
echo    Frontend: http://localhost:3000
echo    Backend:  http://localhost:5000
echo.
echo Documentation:
echo    - Full Docs: .\docs\README.md
echo    - Deployment: .\docs\DEPLOYMENT.md
echo.

echo [✓] Happy coding!
echo.
pause

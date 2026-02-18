@echo off
TITLE Internship Scraper Launcher (DIRECT PATH MODE)
cd /d "%~dp0"
CLS

ECHO ==========================================
ECHO      Internship Scraper Tool Launcher
ECHO      *** DIRECT PATH MODE ***
ECHO ==========================================
ECHO.

:: 0. Clean up old processes (Fix "Address already in use" error)
ECHO [0/4] Cleaning up old background processes...
taskkill /F /IM node.exe /T >nul 2>&1
ECHO Old processes stopped.

:: 1. Define Hardcoded Paths
SET "NODE_EXE=C:\Program Files\nodejs\node.exe"
SET "NPM_CMD=C:\Program Files\nodejs\npm.cmd"

:: 2. Verify Node Exists
IF EXIST "%NODE_EXE%" (
    ECHO [OK] Found Node.js at: "%NODE_EXE%"
) ELSE (
    ECHO [ERROR] Could not find Node.js at: "%NODE_EXE%"
    ECHO.
    ECHO Please install Node.js from https://nodejs.org/
    PAUSE
    EXIT /B
)

:: 3. Verify NPM Exists
IF EXIST "%NPM_CMD%" (
    ECHO [OK] Found NPM at: "%NPM_CMD%"
) ELSE (
    ECHO [ERROR] Could not find NPM at: "%NPM_CMD%"
    PAUSE
    EXIT /B
)
ECHO.

:: Server Setup
ECHO [1/4] Setting up Backend...
CD server || (
    ECHO [ERROR] Could not find 'server' directory.
    PAUSE
    EXIT /B
)

IF NOT EXIST "node_modules" (
    ECHO Installing backend dependencies...
    call "%NPM_CMD%" install
    IF %ERRORLEVEL% NEQ 0 (
        ECHO [ERROR] Failed to install backend dependencies.
        PAUSE
        EXIT /B
    )
) ELSE (
    ECHO Backend dependencies already installed.
)

:: Start Server in background
ECHO [2/4] Starting Backend Server...
:: Note: The empty quotes "" after /k are to handle the quoting of the command properly if needed, but usually redundant. 
:: We use simple nesting here.
start "Internship Scraper Backend" cmd /k ""%NODE_EXE%" index.js || PAUSE"
CD ..

:: Frontend Setup
ECHO [3/4] Setting up Frontend...
CD client || (
    ECHO [ERROR] Could not find 'client' directory.
    PAUSE
    EXIT /B
)

IF NOT EXIST "node_modules" (
    ECHO Installing frontend dependencies...
    call "%NPM_CMD%" install
    IF %ERRORLEVEL% NEQ 0 (
        ECHO [ERROR] Failed to install frontend dependencies.
        PAUSE
        EXIT /B
    )
) ELSE (
    ECHO Frontend dependencies already installed.
)

:: Start Frontend
ECHO [4/4] Starting Frontend...
ECHO.
ECHO The application will open in your browser shortly...
ECHO.
ECHO NOTE: Keep the "Internship Scraper Backend" window OPEN.
ECHO If the browser doesn't open, go to: http://localhost:5173
ECHO.
call "%NPM_CMD%" run dev

PAUSE

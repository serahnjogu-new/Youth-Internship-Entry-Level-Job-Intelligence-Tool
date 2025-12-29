@echo off
TITLE Internship Scraper Launcher
CLS

ECHO ==========================================
ECHO      Internship Scraper Tool Launcher
ECHO ==========================================
ECHO.

:: Check for Node.js
WHERE node >nul 2>nul
IF %ERRORLEVEL% NEQ 0 (
    ECHO [ERROR] Node.js is STILL NOT DETECTED.
    ECHO.
    ECHO 1. Did you install Node.js? (https://nodejs.org/)
    ECHO 2. Did you restart your computer/terminal after installing?
    ECHO.
    ECHO Please restart your computer and try again.
    PAUSE
    EXIT /B
)

ECHO [OK] Node.js found.
ECHO.

:: Server Setup
ECHO [1/4] Setting up Backend...
CD server
IF NOT EXIST "node_modules" (
    ECHO Installing backend dependencies (this may take a minute)...
    call npm install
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
:: We use start /B to run in background of this window or start "Title" for new window
start "Internship Scraper Backend" cmd /k "node index.js || PAUSE"
CD ..

:: Frontend Setup
ECHO [3/4] Setting up Frontend...
CD client
IF NOT EXIST "node_modules" (
    ECHO Installing frontend dependencies (this may take a minute)...
    call npm install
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
call npm run dev

PAUSE

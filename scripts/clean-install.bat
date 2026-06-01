@echo off
REM Clean install script for fixing dependency and cache issues (Windows)
REM Usage: scripts\clean-install.bat

echo.
echo ========================================
echo   Clean Installation Script
echo ========================================
echo.

echo [1/6] Removing node_modules...
if exist node_modules (
    rmdir /s /q node_modules
    echo       Done!
) else (
    echo       node_modules not found, skipping...
)

echo.
echo [2/6] Removing .next build cache...
if exist .next (
    rmdir /s /q .next
    echo       Done!
) else (
    echo       .next not found, skipping...
)

echo.
echo [3/6] Removing package-lock.json...
if exist package-lock.json (
    del /f package-lock.json
    echo       Done!
) else (
    echo       package-lock.json not found, skipping...
)

echo.
echo [4/6] Clearing npm cache...
call npm cache clean --force
echo       Done!

echo.
echo [5/6] Installing dependencies...
call npm install
if errorlevel 1 (
    echo       ERROR: npm install failed!
    pause
    exit /b 1
)
echo       Done!

echo.
echo [6/6] Generating Prisma Client...
call npx prisma generate
if errorlevel 1 (
    echo       ERROR: Prisma generate failed!
    pause
    exit /b 1
)
echo       Done!

echo.
echo ========================================
echo   Clean installation complete!
echo ========================================
echo.
echo Next steps:
echo   1. npm run dev - Start development server
echo   2. Clear browser cookies and cache
echo   3. Reload the page
echo.

pause

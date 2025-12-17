@echo off
REM Static build script (Windows version)
REM Temporarily exclude API routes and perform static export

setlocal enabledelayedexpansion

set BUILD_TARGET=%1

if "%BUILD_TARGET%"=="" (
    echo Usage: scripts\build-static.bat [web^|native]
    exit /b 1
)

echo [BUILD] Building static files for: %BUILD_TARGET%

REM Temporarily move API directory
if exist "app\api" (
    echo [INFO] Temporarily moving app\api to .api-backup\
    if exist ".api-backup" rmdir /s /q ".api-backup"
    move "app\api" ".api-backup" >nul
)

REM Temporarily move dynamic route pages
echo [INFO] Temporarily hiding dynamic route pages
if exist ".dynamic-routes-backup" rmdir /s /q ".dynamic-routes-backup"
mkdir ".dynamic-routes-backup" >nul 2>&1

REM Find and move dynamic routes (e.g. [id])
for /r "app" %%f in (*page.tsx) do (
    set "filepath=%%f"
    echo !filepath! | findstr /C:"[" >nul
    if not errorlevel 1 (
        REM If path contains [ (dynamic route)
        set "relpath=!filepath:%CD%\=!"
        set "relpath=!relpath:app\=!"
        set "backuppath=.dynamic-routes-backup\!relpath!"
        for %%d in ("!backuppath!") do (
            mkdir "%%~dpd" >nul 2>&1
            move "!filepath!" "!backuppath!" >nul 2>&1
        )
    )
)

REM Temporarily move pages using force-dynamic
for %%p in (app\sales\page.tsx app\trending\page.tsx) do (
    if exist "%%p" (
        set "pagepath=%%p"
        set "relpath=!pagepath:app\=!"
        set "backuppath=.dynamic-routes-backup\!relpath!"
        for %%d in ("!backuppath!") do mkdir "%%~dpd" >nul 2>&1
        move "%%p" "!backuppath!" >nul 2>&1
    )
)

REM Execute build
if "%BUILD_TARGET%"=="web" (
    echo [WEB] Building for Web ^(Cloudflare Pages^)
    set NEXT_PUBLIC_BUILD_TARGET=static-web
    call npm run build
    set BUILD_RESULT=!errorlevel!
) else if "%BUILD_TARGET%"=="native" (
    echo [NATIVE] Building for Native ^(Android/iOS^)
    set NEXT_PUBLIC_BUILD_TARGET=static-native
    call npm run build
    set BUILD_RESULT=!errorlevel!
) else (
    echo [ERROR] Invalid target: %BUILD_TARGET%
    set BUILD_RESULT=1
)

REM Restore files
echo [INFO] Restoring app\api and dynamic route pages

if exist ".api-backup" (
    if exist "app\api" rmdir /s /q "app\api"
    move ".api-backup" "app\api" >nul
)

if exist ".dynamic-routes-backup" (
    REM Restore from backup
    for /r ".dynamic-routes-backup" %%f in (*page.tsx) do (
        set "filepath=%%f"
        set "relpath=!filepath:%CD%\.dynamic-routes-backup\=!"
        set "targetpath=app\!relpath!"
        for %%d in ("!targetpath!") do mkdir "%%~dpd" >nul 2>&1
        move "!filepath!" "!targetpath!" >nul 2>&1
    )
    rmdir /s /q ".dynamic-routes-backup"
)

if !BUILD_RESULT! neq 0 (
    echo [ERROR] Build failed
    exit /b !BUILD_RESULT!
)

echo [SUCCESS] Build completed successfully!
exit /b 0

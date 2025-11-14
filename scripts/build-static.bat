@echo off
REM 静的ビルドスクリプト（Windows版）
REM APIルートを一時的に除外して静的エクスポートを実行

setlocal enabledelayedexpansion

set BUILD_TARGET=%1

if "%BUILD_TARGET%"=="" (
    echo Usage: scripts\build-static.bat [web^|native]
    exit /b 1
)

echo 📦 Building static files for: %BUILD_TARGET%

REM APIディレクトリを一時的に移動
if exist "app\api" (
    echo 🔄 Temporarily moving app\api to .api-backup\
    if exist ".api-backup" rmdir /s /q ".api-backup"
    move "app\api" ".api-backup" >nul
)

REM 動的ルートページを一時的に移動
echo 🔄 Temporarily hiding dynamic route pages
if exist ".dynamic-routes-backup" rmdir /s /q ".dynamic-routes-backup"
mkdir ".dynamic-routes-backup" >nul 2>&1

REM 動的ルート（[id]等）を探して移動（ゲーム詳細ページは除外）
for /r "app" %%f in (*page.tsx) do (
    set "filepath=%%f"
    echo !filepath! | findstr /C:"[" >nul
    if not errorlevel 1 (
        REM ゲーム詳細ページは静的生成するため除外しない
        echo !filepath! | findstr /C:"games\\[platform]\\[id]" >nul
        if errorlevel 1 (
            REM パスに[が含まれる場合（動的ルート）
            set "relpath=!filepath:%CD%\=!"
            set "relpath=!relpath:app\=!"
            set "backuppath=.dynamic-routes-backup\!relpath!"
            for %%d in ("!backuppath!") do (
                mkdir "%%~dpd" >nul 2>&1
                move "!filepath!" "!backuppath!" >nul 2>&1
            )
        )
    )
)

REM force-dynamicを使用しているページを一時的に移動
for %%p in (app\articles\page.tsx app\sales\page.tsx app\trending\page.tsx) do (
    if exist "%%p" (
        set "pagepath=%%p"
        set "relpath=!pagepath:app\=!"
        set "backuppath=.dynamic-routes-backup\!relpath!"
        for %%d in ("!backuppath!") do mkdir "%%~dpd" >nul 2>&1
        move "%%p" "!backuppath!" >nul 2>&1
    )
)

REM ビルド実行
if "%BUILD_TARGET%"=="web" (
    echo 🌐 Building for Web ^(Cloudflare Pages^)
    set NEXT_PUBLIC_BUILD_TARGET=static-web
    call npm run build
    set BUILD_RESULT=!errorlevel!
) else if "%BUILD_TARGET%"=="native" (
    echo 📱 Building for Native ^(Android/iOS^)
    set NEXT_PUBLIC_BUILD_TARGET=static-native
    call npm run build
    set BUILD_RESULT=!errorlevel!
) else (
    echo ❌ Invalid target: %BUILD_TARGET%
    set BUILD_RESULT=1
)

REM ファイルを復元
echo 🔄 Restoring app\api and dynamic route pages

if exist ".api-backup" (
    if exist "app\api" rmdir /s /q "app\api"
    move ".api-backup" "app\api" >nul
)

if exist ".dynamic-routes-backup" (
    REM バックアップから復元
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
    echo ❌ Build failed
    exit /b !BUILD_RESULT!
)

echo ✅ Build completed successfully!
exit /b 0

@echo off
REM GameStats - Android アプリセットアップスクリプト（Windows版）
REM このスクリプトは、WebアプリをAndroidアプリに変換するための初期設定を行います

setlocal enabledelayedexpansion

echo ==================================
echo GameStats Android セットアップ
echo ==================================
echo.

REM 1. Node.js と npm のバージョン確認
echo [INFO] Node.js と npm のバージョンを確認中...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js がインストールされていません
    echo [INFO] Node.js 18以上をインストールしてください: https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
for /f "tokens=*" %%i in ('npm -v') do set NPM_VERSION=%%i

echo [SUCCESS] Node.js: %NODE_VERSION%
echo [SUCCESS] npm: %NPM_VERSION%
echo.

REM 2. Java Development Kit (JDK) のバージョン確認
echo [INFO] Java Development Kit (JDK) のバージョンを確認中...
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARN] JDK がインストールされていません
    echo [INFO] JDK 17以上をインストールしてください: https://adoptium.net/
    echo.
) else (
    for /f "tokens=3" %%i in ('java -version 2^>^&1 ^| findstr /i "version"') do set JAVA_VERSION=%%i
    echo [SUCCESS] Java: %JAVA_VERSION%
    echo.
)

REM 3. Android SDK の確認
echo [INFO] Android SDK のインストールを確認中...
if defined ANDROID_HOME (
    if exist "%ANDROID_HOME%\platform-tools\adb.exe" (
        echo [SUCCESS] Android SDK が見つかりました: %ANDROID_HOME%
        echo.
    ) else (
        echo [WARN] ANDROID_HOME は設定されていますが、SDK が見つかりません
        echo [INFO] Android Studio を使用して Android SDK をインストールしてください
        echo.
    )
) else (
    echo [WARN] ANDROID_HOME 環境変数が設定されていません
    echo.
    echo =========================================
    echo Android Studio をインストールしてください
    echo =========================================
    echo.
    echo 1. https://developer.android.com/studio にアクセス
    echo 2. Android Studio をダウンロードしてインストール
    echo 3. インストール後、Android SDK を設定
    echo.
    echo 環境変数の設定:
    echo 1. スタートメニュー → 「環境変数を編集」で検索
    echo 2. システム環境変数 → 新規
    echo 3. 変数名: ANDROID_HOME
    echo 4. 変数値: C:\Users\^<ユーザー名^>\AppData\Local\Android\Sdk
    echo 5. Path に追加: %%ANDROID_HOME%%\platform-tools
    echo.
    echo 設定後、コマンドプロンプトを再起動して、再度このスクリプトを実行してください
    echo.
)

REM 4. プロジェクトルートに移動
cd /d "%~dp0.."

REM 5. Capacitor の依存関係をインストール
echo [INFO] Capacitor の依存関係をインストール中...
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] npm install に失敗しました
    pause
    exit /b 1
)
echo [SUCCESS] 依存関係のインストール完了
echo.

REM 6. Android プラットフォームを追加
echo [INFO] Android プラットフォームを追加中...
if exist "android\" (
    echo [WARN] android ディレクトリが既に存在します。スキップします。
    echo.
) else (
    call npx cap add android
    if %errorlevel% neq 0 (
        echo [ERROR] Androidプラットフォームの追加に失敗しました
        pause
        exit /b 1
    )
    echo [SUCCESS] Android プラットフォームを追加しました
    echo.
)

REM 7. capacitor.config.ts の確認
echo [INFO] Capacitor 設定を確認中...
echo.
echo =========================================
echo 重要: capacitor.config.ts を確認してください
echo =========================================
echo.
echo Android/iOSアプリは静的ビルドモードで動作します:
echo.
echo ✅ webDir: 'out-native'
echo    - Android/iOS版用の静的ファイルディレクトリ
echo    - npm run build:native で生成
echo.
echo ✅ server.url は設定しない
echo    - 静的ファイルがアプリに同梱されます
echo    - APIサーバーとの通信のみ発生
echo.
echo ⚠ Web版との違い:
echo - Web版: Cloudflare Workers経由でSteam APIを呼び出す
echo - Android/iOS版: 直接Steam APIを呼び出せる（CORS制限なし）
echo.

REM 8. .env ファイルの確認
echo [INFO] .env ファイルを確認中...
if exist ".env" (
    echo [SUCCESS] .env ファイルが見つかりました
    echo.
) else (
    echo [WARN] .env ファイルが見つかりません
    echo.
    if exist ".env.example" (
        echo .env.example ファイルをコピーしますか？ (y/n)
        set /p COPY_ENV="入力してください: "
        if /i "!COPY_ENV!"=="y" (
            copy ".env.example" ".env" >nul
            echo [SUCCESS] .env ファイルを作成しました
            echo [INFO] .env ファイルを編集して、必要な環境変数を設定してください
            echo.
        )
    ) else (
        echo [ERROR] .env.example ファイルも見つかりません
        echo [INFO] リポジトリを再クローンするか、.env ファイルを手動で作成してください
        echo.
    )
)

REM 9. 完了メッセージ
echo.
echo =========================================
echo ✅ セットアップ完了！
echo =========================================
echo.
echo 次のステップ:
echo.
echo 1. .env ファイルを編集
echo    - NEXT_PUBLIC_API_URL: APIサーバーのURL
echo    - NEXTAUTH_SECRET: openssl rand -base64 32 で生成
echo    - GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET: Google OAuth
echo    - NEXT_PUBLIC_ADMOB_*: AdMob設定（広告を使う場合）
echo    - NEXT_PUBLIC_ADS_TEST_MODE="true" を設定（開発時）
echo.
echo 2. Android/iOS版用の静的ファイルをビルド
echo    npm run build:native
echo.
echo 3. Androidプロジェクトに同期
echo    npx cap sync android
echo.
echo 4. Android Studio を開く
echo    npx cap open android
echo.
echo 5. Android Studio でビルド・実行
echo    - 上部の「Run」ボタンをクリック
echo    - エミュレータまたは実機を選択
echo.
echo 6. リリースビルド（Google Playに公開する場合）
echo    - 署名キーを作成
echo    - Build → Generate Signed Bundle / APK
echo.
echo =========================================
echo.
echo 詳細は docs\ANDROID_APP_GUIDE.md を参照してください
echo.

pause

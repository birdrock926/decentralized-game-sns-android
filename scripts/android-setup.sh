#!/bin/bash

# GameStats - Android アプリセットアップスクリプト（Linux/macOS版）
# このスクリプトは、WebアプリをAndroidアプリに変換するための初期設定を行います

set -e  # エラーが発生したら即座に停止

echo "=================================="
echo "GameStats Android セットアップ"
echo "=================================="
echo ""

# 色付きログ
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

# 1. Node.js と npm のバージョン確認
log_info "Node.js と npm のバージョンを確認中..."
node_version=$(node -v 2>/dev/null || echo "not installed")
npm_version=$(npm -v 2>/dev/null || echo "not installed")

if [ "$node_version" = "not installed" ]; then
    log_error "Node.js がインストールされていません"
    log_info "Node.js 18以上をインストールしてください: https://nodejs.org/"
    exit 1
fi

log_success "Node.js: $node_version"
log_success "npm: $npm_version"
echo ""

# 2. Java Development Kit (JDK) のバージョン確認
log_info "Java Development Kit (JDK) のバージョンを確認中..."
java_version=$(java -version 2>&1 | head -n 1 || echo "not installed")

if [[ "$java_version" == "not installed" ]] || ! command -v java &> /dev/null; then
    log_warn "JDK がインストールされていません"
    log_info "JDK 17以上をインストールしてください: https://adoptium.net/"
    echo ""
else
    log_success "Java: $java_version"
    echo ""
fi

# 3. Android SDK の確認
log_info "Android SDK のインストールを確認中..."
if [ -n "$ANDROID_HOME" ] && [ -d "$ANDROID_HOME" ]; then
    if [ -f "$ANDROID_HOME/platform-tools/adb" ]; then
        log_success "Android SDK が見つかりました: $ANDROID_HOME"
        echo ""
    else
        log_warn "ANDROID_HOME は設定されていますが、SDK が見つかりません"
        log_info "Android Studio を使用して Android SDK をインストールしてください"
        echo ""
    fi
else
    log_warn "ANDROID_HOME 環境変数が設定されていません"
    echo ""
    echo "========================================="
    echo "Android Studio をインストールしてください"
    echo "========================================="
    echo ""
    echo "1. https://developer.android.com/studio にアクセス"
    echo "2. Android Studio をダウンロードしてインストール"
    echo "3. インストール後、Android SDK を設定"
    echo ""
    echo "環境変数の設定（Linux/macOS）:"
    echo "~/.bashrc または ~/.zshrc に追加:"
    echo ""
    echo "  export ANDROID_HOME=\$HOME/Android/Sdk"
    echo "  export PATH=\$PATH:\$ANDROID_HOME/emulator"
    echo "  export PATH=\$PATH:\$ANDROID_HOME/platform-tools"
    echo "  export PATH=\$PATH:\$ANDROID_HOME/tools"
    echo "  export PATH=\$PATH:\$ANDROID_HOME/tools/bin"
    echo ""
    echo "設定後、シェルを再起動して、再度このスクリプトを実行してください"
    echo ""
fi

# 4. Capacitor の依存関係をインストール
log_info "Capacitor の依存関係をインストール中..."
npm install
log_success "依存関係のインストール完了"
echo ""

# 5. Android プラットフォームを追加
log_info "Android プラットフォームを追加中..."
if [ -d "android" ]; then
    log_warn "android ディレクトリが既に存在します。スキップします。"
    echo ""
else
    npx cap add android
    log_success "Android プラットフォームを追加しました"
    echo ""
fi

# 6. capacitor.config.ts の確認
log_info "Capacitor 設定を確認中..."
echo ""
echo "========================================="
echo "重要: capacitor.config.ts を確認してください"
echo "========================================="
echo ""
echo "Android/iOSアプリは静的ビルドモードで動作します:"
echo ""
echo "✅ webDir: 'out-native'"
echo "   - Android/iOS版用の静的ファイルディレクトリ"
echo "   - npm run build:native で生成"
echo ""
echo "✅ server.url は設定しない"
echo "   - 静的ファイルがアプリに同梱されます"
echo "   - APIサーバーとの通信のみ発生"
echo ""
echo "⚠ Web版との違い:"
echo "- Web版: Cloudflare Workers経由でSteam APIを呼び出す"
echo "- Android/iOS版: 直接Steam APIを呼び出せる（CORS制限なし）"
echo ""

# 7. .env ファイルの確認
log_info ".env ファイルを確認中..."
if [ -f ".env" ]; then
    log_success ".env ファイルが見つかりました"
    echo ""
else
    log_warn ".env ファイルが見つかりません"
    echo ""
    if [ -f ".env.example" ]; then
        read -p ".env.example ファイルをコピーしますか？ (y/n): " COPY_ENV
        if [ "$COPY_ENV" = "y" ] || [ "$COPY_ENV" = "Y" ]; then
            cp .env.example .env
            log_success ".env ファイルを作成しました"
            log_info ".env ファイルを編集して、必要な環境変数を設定してください"
            echo ""
        fi
    else
        log_error ".env.example ファイルも見つかりません"
        log_info "リポジトリを再クローンするか、.env ファイルを手動で作成してください"
        echo ""
    fi
fi

# 8. 完了メッセージ
echo ""
echo "========================================="
echo "✅ セットアップ完了！"
echo "========================================="
echo ""
echo "次のステップ:"
echo ""
echo "1. .env ファイルを編集"
echo "   - NEXT_PUBLIC_API_URL: APIサーバーのURL"
echo "   - NEXTAUTH_SECRET: openssl rand -base64 32 で生成"
echo "   - GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET: Google OAuth"
echo "   - NEXT_PUBLIC_ADMOB_*: AdMob設定（広告を使う場合）"
echo "   - NEXT_PUBLIC_ADS_TEST_MODE=\"true\" を設定（開発時）"
echo ""
echo "2. Android/iOS版用の静的ファイルをビルド"
echo "   npm run build:native"
echo ""
echo "3. Androidプロジェクトに同期"
echo "   npx cap sync android"
echo ""
echo "4. Android Studio を開く"
echo "   npx cap open android"
echo ""
echo "5. Android Studio でビルド・実行"
echo "   - 上部の「Run」ボタンをクリック"
echo "   - エミュレータまたは実機を選択"
echo ""
echo "6. リリースビルド（Google Playに公開する場合）"
echo "   - 署名キーを作成"
echo "   - Build → Generate Signed Bundle / APK"
echo ""
echo "========================================="
echo ""
echo "詳細は docs/ANDROID_APP_GUIDE.md を参照してください"
echo ""

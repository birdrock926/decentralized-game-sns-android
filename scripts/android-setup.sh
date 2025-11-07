#!/bin/bash

# GameStats - Android アプリセットアップスクリプト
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

# 2. Capacitor の依存関係をインストール
log_info "Capacitor の依存関係をインストール中..."
npm install
log_success "依存関係のインストール完了"

# 3. Android プラットフォームを追加
log_info "Android プラットフォームを追加中..."
if [ -d "android" ]; then
    log_warn "android ディレクトリが既に存在します。スキップします。"
else
    npx cap add android
    log_success "Android プラットフォームを追加しました"
fi

# 4. capacitor.config.ts の URL を設定
log_info "Capacitor 設定を確認中..."
echo ""
echo "========================================="
echo "重要: Webサーバーの URL を設定してください"
echo "========================================="
echo ""
echo "Androidアプリは以下のいずれかのモードで動作します:"
echo ""
echo "1. 本番モード（推奨）"
echo "   - OCI無料枠でデプロイしたWebサイトに接続"
echo "   - 例: https://yourdomain.com"
echo "   - capacitor.config.ts の server.url を設定"
echo ""
echo "2. 開発モード"
echo "   - ローカルのNext.jsサーバーに接続"
echo "   - 例: http://192.168.1.100:3000"
echo "   - ローカルIPアドレスを使用（localhostは使えません）"
echo "   - capacitor.config.ts の server.url と cleartext を設定"
echo ""
log_warn "capacitor.config.ts を編集して、server.url を設定してください"

# 5. Android Studio の確認
log_info "Android Studio のインストールを確認中..."
if command -v studio &> /dev/null || [ -d "/Applications/Android Studio.app" ] || [ -d "/opt/android-studio" ] || [ -d "$HOME/android-studio" ]; then
    log_success "Android Studio が見つかりました"
else
    log_warn "Android Studio が見つかりませんでした"
    echo ""
    echo "========================================="
    echo "Android Studio をインストールしてください"
    echo "========================================="
    echo ""
    echo "1. https://developer.android.com/studio にアクセス"
    echo "2. Android Studio をダウンロードしてインストール"
    echo "3. インストール後、Android SDKを設定"
    echo "4. 再度このスクリプトを実行してください"
    echo ""
fi

# 6. 完了メッセージ
echo ""
echo "========================================="
echo "✅ セットアップ完了！"
echo "========================================="
echo ""
echo "次のステップ:"
echo ""
echo "1. capacitor.config.ts を編集"
echo "   - server.url にWebサーバーのURLを設定"
echo "   - 本番: https://yourdomain.com"
echo "   - 開発: http://YOUR_LOCAL_IP:3000"
echo ""
echo "2. Android Studio を開く"
echo "   npm run android:open"
echo ""
echo "3. Android Studio でビルド"
echo "   - 上部の「Build」→「Build Bundle(s) / APK(s)」→「Build APK(s)」"
echo "   - または「Build」→「Generate Signed Bundle / APK」（署名付き）"
echo ""
echo "4. 実機またはエミュレータで実行"
echo "   - Android Studio の「Run」ボタンをクリック"
echo ""
echo "========================================="
echo ""
echo "詳細は docs/ANDROID_APP_GUIDE.md を参照してください"

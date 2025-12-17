#!/bin/bash

# GameStats - OCI Always Free Tier 自動セットアップスクリプト
# このスクリプトは完全無料でGameStatsアプリをOCI上にセットアップします

set -e  # エラーが発生したら即座に停止

echo "=================================="
echo "GameStats OCI セットアップ開始"
echo "=================================="
echo ""

# 色付きログ
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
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

# 1. システムアップデート
log_info "システムをアップデート中..."
sudo apt update
sudo apt upgrade -y
log_success "システムアップデート完了"

# 2. 必要なパッケージのインストール
log_info "基本パッケージをインストール中..."
sudo apt install -y curl wget git build-essential
log_success "基本パッケージインストール完了"

# 3. Node.js 18のインストール
log_info "Node.js 18をインストール中..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt install -y nodejs
    log_success "Node.js $(node -v) インストール完了"
else
    log_success "Node.js $(node -v) は既にインストール済み"
fi

# 4. PostgreSQL 14のインストール
log_info "PostgreSQL 14をインストール中..."
if ! command -v psql &> /dev/null; then
    sudo apt install -y postgresql postgresql-contrib
    sudo systemctl start postgresql
    sudo systemctl enable postgresql
    log_success "PostgreSQL インストール完了"
else
    log_success "PostgreSQL は既にインストール済み"
fi

# 5. データベースとユーザーの作成
log_info "データベースとユーザーを作成中..."

# ランダムなパスワードを生成
DB_PASSWORD=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-25)
DB_NAME="gamestats_db"
DB_USER="gamestats_user"

# PostgreSQLでデータベースとユーザーを作成
sudo -u postgres psql << EOF
-- ユーザーが既に存在する場合は削除
DROP USER IF EXISTS ${DB_USER};
DROP DATABASE IF EXISTS ${DB_NAME};

-- ユーザーとデータベースを作成
CREATE USER ${DB_USER} WITH PASSWORD '${DB_PASSWORD}';
CREATE DATABASE ${DB_NAME} OWNER ${DB_USER};
GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER};
ALTER USER ${DB_USER} CREATEDB;
EOF

log_success "データベース作成完了"
echo ""
echo "========================================="
echo "データベース情報（メモしてください！）"
echo "========================================="
echo "データベース名: ${DB_NAME}"
echo "ユーザー名: ${DB_USER}"
echo "パスワード: ${DB_PASSWORD}"
echo "========================================="
echo ""

# パスワードをファイルに保存（念のため）
echo "DATABASE_URL=\"postgresql://${DB_USER}:${DB_PASSWORD}@localhost:5432/${DB_NAME}\"" > ~/db_credentials.txt
chmod 600 ~/db_credentials.txt
log_info "データベース接続情報を ~/db_credentials.txt に保存しました"

# 6. Nginxのインストール
log_info "Nginxをインストール中..."
if ! command -v nginx &> /dev/null; then
    sudo apt install -y nginx
    sudo systemctl enable nginx
    log_success "Nginx インストール完了"
else
    log_success "Nginx は既にインストール済み"
fi

# 7. PM2のインストール（Node.jsプロセス管理）
log_info "PM2をインストール中..."
if ! command -v pm2 &> /dev/null; then
    sudo npm install -g pm2
    log_success "PM2 インストール完了"
else
    log_success "PM2 は既にインストール済み"
fi

# 8. ファイアウォール設定
log_info "ファイアウォールを設定中..."
sudo apt install -y ufw
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw --force enable
log_success "ファイアウォール設定完了"

# 9. Nginx設定ファイルの作成
log_info "Nginx設定ファイルを作成中..."
sudo tee /etc/nginx/sites-available/gamestats > /dev/null << 'EOF'
server {
    listen 80;
    server_name _;

    client_max_body_size 10M;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }
}
EOF

# シンボリックリンク作成
sudo ln -sf /etc/nginx/sites-available/gamestats /etc/nginx/sites-enabled/gamestats

# デフォルト設定を無効化
sudo rm -f /etc/nginx/sites-enabled/default

# Nginx設定テスト
sudo nginx -t

# Nginx再起動
sudo systemctl restart nginx

log_success "Nginx設定完了"

# 10. スワップファイルの作成（メモリ不足対策）
log_info "スワップファイルを作成中（ビルド時のメモリ不足対策）..."
if [ ! -f /swapfile ]; then
    sudo fallocate -l 2G /swapfile
    sudo chmod 600 /swapfile
    sudo mkswap /swapfile
    sudo swapon /swapfile
    echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
    log_success "2GBスワップファイル作成完了"
else
    log_success "スワップファイルは既に存在します"
fi

echo ""
echo "========================================="
echo "✅ セットアップ完了！"
echo "========================================="
echo ""
echo "次のステップ:"
echo "1. プロジェクトディレクトリに移動:"
echo "   cd ~/suisen"
echo ""
echo "2. .envファイルを作成:"
echo "   nano .env"
echo ""
echo "3. 以下をコピペして編集:"
echo "   DATABASE_URL=\"postgresql://${DB_USER}:${DB_PASSWORD}@localhost:5432/${DB_NAME}\""
echo "   NEXTAUTH_URL=\"http://あなたのPublic-IP\""
echo "   NEXTAUTH_SECRET=\"\$(openssl rand -base64 32)\""
echo "   NEXT_PUBLIC_APP_URL=\"http://あなたのPublic-IP\""
echo "   STEAM_API_KEY=\"あなたのSteamAPIキー\""
echo ""
echo "4. 依存関係をインストール:"
echo "   npm install"
echo ""
echo "5. Prismaセットアップ:"
echo "   npx prisma generate"
echo "   npx prisma migrate deploy"
echo ""
echo "6. ビルド:"
echo "   npm run build"
echo ""
echo "7. アプリケーション起動:"
echo "   pm2 start npm --name \"gamestats\" -- start"
echo "   pm2 save"
echo "   pm2 startup"
echo ""
echo "========================================="
echo "データベース接続情報: ~/db_credentials.txt"
echo "========================================="

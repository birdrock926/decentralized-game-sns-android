# Ubuntu Server 向け本番セットアップガイド（Cloudflare Tunnel 前提 / 2025-11）

このリポジトリ `suisen/` を Ubuntu Server で運用し、Cloudflare Tunnel 経由で公開する手順をまとめます。80/443を自宅で開けずに公開したいケースを前提にしています。

---
## 0. 用語ざっくり
- **Next.js**: WebとAPIを同じプロジェクトで動かす枠組み。`npm run dev` で開発サーバが立つ。
- **Prisma**: DB操作ツール。`prisma migrate deploy` でPostgreSQLにテーブルを作る。
- **NextAuth**: Google / Discord / LINE / Steam などでログインする仕組み。
- **PostgreSQL (PG)**: 本番DBとして使う。Ubuntuに直接インストール。
- **Cloudflare Tunnel**: Cloudflare経由でローカルのポートを公開する仕組み。自宅グローバルIPを晒さずに公開できる。
- **ドメイン (<your-domain>)**: 本番URL。例: `api.example.com`（CloudflareでDNS管理している前提）。
- **ALLOWED_ORIGINS**: 許可するアクセス元。CORSエラー時に確認。
- **環境変数 (.env)**: DB接続情報や秘密鍵などを入れる設定ファイル。

---
## 1. 必要なもの
- Ubuntu Server 20.04 以降（rootまたはsudo権限あり）
- Cloudflare管理下のドメイン（例: `api.example.com`）
- Node.js 18 以上
- PostgreSQL（ローカルにインストール）

---
## 2. Node.js と必須ツール
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs build-essential
node -v   # v18 以上を確認
npm -v
sudo apt-get install -y postgresql postgresql-client
```

---
## 3. PostgreSQL をセットアップ（ローカル）
```bash
sudo -u postgres createuser gamestats_user -P   # パスワード設定
sudo -u postgres createdb gamestats -O gamestats_user
```
接続URL（DATABASE_URL）例:
```
postgresql://gamestats_user:<pass>@localhost:5432/gamestats
```
（外部接続は不要。トンネル経由でWeb/APIのみ公開します）

---
## 4. ソース配置と .env 作成
```bash
sudo mkdir -p /opt/suisen
sudo chown -R $USER:$USER /opt/suisen
cd /opt/suisen
# リポジトリを配置してから
cp .env.example .env
```
`.env` を開いて設定（例）:
```bash
# データベース
DATABASE_URL=postgresql://gamestats_user:<pass>@localhost:5432/gamestats

# 認証（⚠️ 必ず強力な秘密鍵を使用）
NEXTAUTH_URL=https://api.example.com
NEXTAUTH_SECRET=<openssl rand -base64 32 で生成>

# CRON認証（trending-games更新用、⚠️ 必須）
CRON_SECRET=<openssl rand -base64 32 で生成>

# OAuth（使用するプロバイダのみ）
GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=yyyy
DISCORD_CLIENT_ID=...
DISCORD_CLIENT_SECRET=...
LINE_CLIENT_ID=...
LINE_CLIENT_SECRET=...
STEAM_SECRET=steam_web_api_key

# CORS設定
ALLOWED_ORIGINS=https://api.example.com
```

**⚠️ セキュリティ重要事項:**
```bash
# 秘密鍵の生成（必ずこのコマンドで生成してください）
openssl rand -base64 32

# .envファイルの権限を制限
chmod 600 .env
```

ポイント:
- `<your-domain>` をCloudflare管理ドメインに置き換える。
- **NEXTAUTH_SECRET と CRON_SECRET は必ず強力なランダム文字列を使用**
- OAuthは持っているプロバイダだけでOK（まずはGoogleだけでも可）。
- 広告は使わないので AdMob 系 ENV は不要。

---
## 5. 依存インストールとDBマイグレーション
```bash
cd /opt/suisen
npm ci
npx prisma migrate deploy
```
（プロキシが邪魔なら `unset HTTP_PROXY HTTPS_PROXY` を一時的に実行）

---
## 6. 本番ビルドと一時起動テスト
```bash
npm run build
npm start   # 一旦手動確認（http://localhost:3000 で動作確認）
```

---
## 7. cloudflared のセットアップ（Tunnel作成）
```bash
sudo apt update && sudo apt install -y cloudflared
cloudflared tunnel login            # ブラウザでCFに認証
cloudflared tunnel create suisen-tunnel
```
表示された UUID を控えます。

設定ファイル `~/.cloudflared/config.yml` 例:
```
tunnel: <UUID>
credentials-file: /home/<user>/.cloudflared/<UUID>.json
ingress:
  - hostname: api.example.com
    service: http://localhost:3000
  - service: http_status:404
```
DNS ルート作成:
```bash
cloudflared tunnel route dns suisen-tunnel api.example.com
```
常駐化:
```bash
sudo cloudflared service install
sudo systemctl enable cloudflared
sudo systemctl start cloudflared
sudo systemctl status cloudflared
```
これで自宅の80/443を開けずに、`https://api.example.com` でトンネル越しにアクセスできます。

---
## 8. systemd でアプリを常駐化
`/etc/systemd/system/suisen.service`:
```
[Unit]
Description=GameStats Next.js App
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/suisen
EnvironmentFile=/opt/suisen/.env
ExecStart=/usr/bin/npm start
Restart=always

[Install]
WantedBy=multi-user.target
```
有効化:
```bash
sudo systemctl daemon-reload
sudo systemctl enable suisen
sudo systemctl start suisen
sudo systemctl status suisen
```
（cloudflaredが443終端を担うため、Nginxは不要。ローカル3000をcloudflaredが拾います）

---
## 9. デプロイ後のチェック
- `/auth/signin` でGoogleなど1プロバイダ以上でログインできる
- プロフィール編集が保存される
- Steam未連携で表示トグルON → 400（仕様どおり）
- `/contact` 送信 → `/admin/contact` で確認（管理者）
- `/api/posts/[id]/report` → `/admin/reports` で確認
- 管理/編集者で画像アップロードが成功する

---
## 10. 管理者ロール付与
- 管理画面: `/admin`, `/admin/reports`, `/admin/contact`, `/admin/users`
- 初期管理者をメールで指定: `.env` の `ADMIN_EMAILS` に `admin@example.com` などカンマ区切りで。
- 付与されていなければ、DBで `role` を `ADMIN` に手動更新でも可。

---
## 11. OAuthコールバックURL（例）
`api.example.com` をあなたのドメインに置き換えてプロバイダに登録:
- Google: `https://api.example.com/api/auth/callback/google`
- Discord: `https://api.example.com/api/auth/callback/discord`
- LINE: `https://api.example.com/api/auth/callback/line`
- Steam: `https://api.example.com/api/auth/callback/steam`

---
## 12. よくある詰まりと対処
- 127.0.0.1:9 → `HTTP_PROXY`/`HTTPS_PROXY` を空にして再実行。
- DATABASE_URL missing → `.env` を保存したか確認。
- OAuth callback mismatch → プロバイダのリダイレクトURLを `NEXTAUTH_URL` と同じオリジンに。
- CORS/401 → `ALLOWED_ORIGINS` に本番ドメインが入っているか、HTTPSでアクセスしているか確認。
- 画像URLがローカル → `NEXT_PUBLIC_APP_URL` を本番URLに設定して再ビルド。

---
## 13. ローカル開発の最短ステップ
1) `cp .env.example .env` → `DATABASE_URL=file:./dev.db`, `NEXTAUTH_URL=http://localhost:3000`, `NEXTAUTH_SECRET` を設定
2) `npm install`
3) `npx prisma migrate dev`
4) `npm run dev` → http://localhost:3000 で確認

---
## 14. 用語まとめ
- DB: データ保存場所（開発=dev.db、本番=PostgreSQL）
- パス: ファイル/フォルダの場所（例: `/opt/suisen`）
- ドメイン: `api.example.com` のようなアクセス名
- ALLOWED_ORIGINS: 許可するURLの起点。CORSエラー時に確認
- NEXTAUTH_URL: 認証の基点URL。リダイレクトURLもこれに揃える
- ランダム文字列: `openssl rand -base64 32`（Windowsはオンラインジェネレータでも可）

---
## 15. セキュリティチェックリスト

デプロイ前に以下を確認してください：

- [ ] `NEXTAUTH_SECRET` が強力なランダム文字列（32文字以上）
- [ ] `CRON_SECRET` が設定されている（trending-games更新用）
- [ ] `.env` ファイルの権限が `600`（`chmod 600 .env`）
- [ ] デフォルトのパスワード・秘密鍵をすべて変更
- [ ] PostgreSQLが外部からアクセス不可（localhost のみ）
- [ ] ファイアウォール（ufw）が有効

詳細なセキュリティ対策は [`HOME_SERVER_SETUP.md`](../HOME_SERVER_SETUP.md) の「本番環境セキュリティ対策」セクションを参照してください。
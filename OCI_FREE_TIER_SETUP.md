# GameStats - OCI無料枠セットアップガイド（完全無料）

このガイドでは、Oracle Cloud Infrastructure (OCI)の**Always Free Tier（永久無料枠）**を使って、GameStatsアプリを**完全無料**でデプロイする方法を説明します。

## 🎯 このガイドの特徴

- ✅ **完全無料**: 月額費用 $0
- ✅ **DB知識不要**: コピペでOK
- ✅ **高性能**: Arm CPU 4コア、RAM 24GB
- ✅ **自動化スクリプト**: ほぼ全自動でセットアップ

---

## 📋 目次

1. [OCIアカウント作成](#1-ociアカウント作成)
2. [Compute Instanceの作成](#2-compute-instanceの作成)
3. [自動セットアップスクリプトの実行](#3-自動セットアップスクリプトの実行)
4. [環境変数の設定](#4-環境変数の設定)
5. [アプリケーションの起動](#5-アプリケーションの起動)
6. [SSL証明書の設定](#6-ssl証明書の設定オプション)
7. [メンテナンス](#7-メンテナンス)

---

## 1. OCIアカウント作成

### 前提条件
- クレジットカード（本人確認用、課金されません）
- メールアドレス

### 手順

1. **OCIアカウント登録**
   - https://www.oracle.com/cloud/free/ にアクセス
   - 「Start for free」をクリック
   - メールアドレス、国、名前などを入力
   - クレジットカード情報を入力（本人確認のみ、Always Free Tierは課金されません）

2. **アカウント確認**
   - メールで確認リンクが届く
   - リンクをクリックしてアカウントを有効化

3. **OCIコンソールにログイン**
   - https://cloud.oracle.com/
   - Cloud Account Name、ユーザー名、パスワードを入力

✅ アカウント作成完了！

---

## 2. Compute Instanceの作成

### OCIコンソールでの作成手順

1. **OCIコンソールにログイン**
   - https://cloud.oracle.com/

2. **Compute Instanceの作成**
   - 左上の「☰」メニュー → 「Compute」→「Instances」
   - 「Create Instance」をクリック

3. **基本設定**
   - **Name**: `gamestats-app`（任意の名前）
   - **Compartment**: デフォルトのまま

4. **Placement（配置）**
   - **Availability Domain**: デフォルトのまま

5. **Image and Shape（OSとスペック）**

   **Image（OS）**:
   - 「Change Image」をクリック
   - 「Canonical Ubuntu」→「22.04」を選択
   - 「Select Image」をクリック

   **Shape（スペック）** - **重要！**:
   - 「Change Shape」をクリック
   - 「Ampere」を選択（Arm CPU - Always Free対象）
   - **Shape**: `VM.Standard.A1.Flex`
   - **OCPU count**: `4`（最大4まで無料）
   - **Memory (GB)**: `24`（最大24GBまで無料）
   - 「Select Shape」をクリック

6. **Networking（ネットワーク）**
   - **Primary VNIC**:
     - デフォルトのまま（新しいVCNが自動作成されます）
   - **Public IP address**:
     - 「Assign a public IPv4 address」にチェック（デフォルトでチェック済み）

7. **Add SSH Keys（SSH接続用の鍵）**

   **ローカルPCで鍵を生成**（まだ鍵がない場合）:
   ```bash
   # Windows（Git Bash）、Mac、Linuxで実行
   ssh-keygen -t rsa -b 4096 -f ~/.ssh/oci_key
   # パスフレーズは空でOK（Enterを2回押す）
   ```

   **公開鍵をOCIにアップロード**:
   - 「Upload public key files (.pub)」を選択
   - 「Choose Files」をクリック
   - `~/.ssh/oci_key.pub`を選択（Windowsなら `C:\Users\あなたの名前\.ssh\oci_key.pub`）

   または

   - 「Paste public keys」を選択
   - 以下のコマンドで公開鍵を表示してコピペ:
     ```bash
     cat ~/.ssh/oci_key.pub
     ```

8. **Boot Volume（ストレージ）**
   - **Size (GB)**: `50`（無料枠は200GBまで）
   - デフォルトのまま

9. **インスタンスの作成**
   - 「Create」をクリック
   - 数分待つとインスタンスが起動（緑色の「Running」になる）

10. **Public IPアドレスをメモ**
    - インスタンス詳細画面で「Public IP」をコピー
    - 例: `123.456.789.012`

### ファイアウォールの設定（ポート開放）

**OCIコンソールで設定**:

1. インスタンス詳細画面 → 「Primary VNIC」の下のサブネット名をクリック
2. 「Security Lists」→ デフォルトのSecurity Listをクリック
3. 「Add Ingress Rules」をクリック
4. **HTTPアクセス用**:
   - **Source CIDR**: `0.0.0.0/0`
   - **Destination Port Range**: `80`
   - 「Add Ingress Rules」をクリック
5. もう一度「Add Ingress Rules」をクリック
6. **HTTPSアクセス用**:
   - **Source CIDR**: `0.0.0.0/0`
   - **Destination Port Range**: `443`
   - 「Add Ingress Rules」をクリック

**Ubuntu側のファイアウォール設定（後でSSH接続後に実行）**:
```bash
# 後で実行（今はメモだけ）
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp
sudo ufw enable
```

✅ Compute Instance作成完了！

### ⚠️ エラー: "Out of capacity for shape VM.Standard.A1.Flex"

**このエラーが出た場合:**

VM.Standard.A1.Flex（Armインスタンス）は**完全無料**で使えるため、非常に人気が高く容量不足になることがよくあります。

#### 解決策1: 別のAvailability Domainで試す（AD-2/AD-3が選べる場合）

1. OCIコンソールで「Create Instance」画面に戻る
2. **Placement** セクションで **Availability Domain** を変更
   - AD-1 → **AD-2** または **AD-3** に変更
3. もう一度「Create」をクリック

**これで成功する可能性が高いです！**

**⚠️ AD-1しか選べない場合**は、解決策2以降を試してください。

#### 解決策2: スペックを少し下げて試す（AD-1しか選べない場合に有効）

**OCPU 4、RAM 24GB は非常に人気が高い**ため、スペックを下げると成功しやすくなります。

1. OCIコンソールで「Create Instance」画面に戻る
2. **Shape（スペック）**を変更:
   - **OCPU count**: `2`（4から2に下げる）
   - **Memory (GB)**: `12`（24から12に下げる）
3. もう一度「Create」をクリック

**これでも無料枠内です！** OCPU 2、RAM 12GBでも十分動作します。

**成功したら後でスペックアップ可能:**
- インスタンス停止 → Shape変更 → 再起動
- 後から OCPU 4、RAM 24GB に変更できます

#### 解決策3: 時間を置いて再試行

- 深夜や早朝など、利用者が少ない時間帯に試す
- 平日の昼間より、週末の方が空いている可能性が高い

#### 解決策3: 自動リトライスクリプト（確実に取得）

容量が空くまで自動的にリトライするスクリプトを用意しています。

**OCI CLIのインストール:**
```bash
# macOS
brew install oci-cli

# Linux
bash -c "$(curl -L https://raw.githubusercontent.com/oracle/oci-cli/master/scripts/install/install.sh)"

# Windows
# https://docs.oracle.com/en-us/iaas/Content/API/SDKDocs/cliinstall.htm
```

**OCI CLIの設定:**
```bash
oci setup config
```

質問に答えます:
- User OCID: OCIコンソールの右上のユーザーアイコン→「User Settings」で確認
- Tenancy OCID: OCIコンソールの右上のプロフィール→「Tenancy」で確認
- Region: ap-tokyo-1（東京）等
- API Key: Yesと答えると自動生成されます

**自動リトライスクリプトの実行:**

1. `scripts/oci-arm-retry.sh`を開いて、以下を編集:
   - `COMPARTMENT_ID`: コンパートメントOCID
   - `SUBNET_ID`: サブネットOCID
   - `IMAGE_ID`: Ubuntu 22.04のImage OCID
   - `SSH_PUBLIC_KEY`: SSH公開鍵

2. スクリプトを実行:
   ```bash
   chmod +x scripts/oci-arm-retry.sh
   ./scripts/oci-arm-retry.sh
   ```

3. 成功するまで自動的にリトライします（バックグラウンドで実行可能）

**スクリプトの動作:**
- すべてのAvailability Domainで順番に試行
- 30秒ごとにリトライ
- 成功したら自動的に停止
- Public IPを表示

#### 解決策4: 別のリージョンで試す

東京リージョンが混雑している場合、他のリージョンで試す:
- **大阪**: ap-osaka-1
- **シンガポール**: ap-singapore-1
- **韓国**: ap-seoul-1

**注意**: リージョンを変更する場合、すべてのリソース（VCN、サブネット等）を新しいリージョンで作成する必要があります。

---

## 3. 自動セットアップスクリプトの実行

### ローカルPCからSSH接続

```bash
# ローカルPCで実行
ssh -i ~/.ssh/oci_key ubuntu@あなたのPublic-IP
# 例: ssh -i ~/.ssh/oci_key ubuntu@123.456.789.012
```

初回接続時に「Are you sure you want to continue connecting?」と聞かれたら `yes` と入力。

### 自動セットアップスクリプトのダウンロードと実行

**サーバー上で実行**（SSH接続後）:

```bash
# リポジトリをクローン（あなたのリポジトリURLに置き換え）
git clone https://github.com/birdrock926/suisen.git
cd suisen

# セットアップスクリプトを実行
chmod +x scripts/oci-setup.sh
./scripts/oci-setup.sh
```

このスクリプトが自動で以下を実行します:
1. ✅ システムのアップデート
2. ✅ Node.js 18のインストール
3. ✅ PostgreSQL 14のインストールと設定
4. ✅ データベースの作成（`gamestats_db`）
5. ✅ データベースユーザーの作成（`gamestats_user`）
6. ✅ Nginxのインストールと設定
7. ✅ PM2のインストール
8. ✅ ファイアウォールの設定

スクリプト完了後、以下の情報が表示されます:
```
=== セットアップ完了！ ===
データベース名: gamestats_db
DBユーザー名: gamestats_user
DBパスワード: （ランダム生成されたパスワード）

次のステップ:
1. .envファイルを作成
2. DATABASE_URLを設定
3. npm run buildを実行
```

**表示されたDBパスワードを必ずメモしてください！**

---

## 4. 環境変数の設定

### .envファイルの作成

```bash
# サーバー上で実行（suisenディレクトリで）
nano .env
```

以下の内容をコピペ（`YOUR_XXX`の部分を変更）:

```env
# Database（PostgreSQL - ローカル）
DATABASE_URL="postgresql://gamestats_user:ここにDBパスワード@localhost:5432/gamestats_db"

# NextAuth
NEXTAUTH_URL="http://あなたのPublic-IP"
NEXTAUTH_SECRET="ここにランダム文字列"

# App URL
NEXT_PUBLIC_APP_URL="http://あなたのPublic-IP"

# Steam API（必須）
STEAM_API_KEY="ここにSteam-APIキー"

# Google OAuth（オプション）
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# Twitter OAuth（オプション）
TWITTER_CLIENT_ID=""
TWITTER_CLIENT_SECRET=""

# Contact Form Email（オプション）
RESEND_API_KEY=""
CONTACT_FROM_EMAIL=""
CONTACT_TO_EMAIL=""

# AdSense（オプション）
NEXT_PUBLIC_ADSENSE_CLIENT_ID=""
NEXT_PUBLIC_ADS_TEST_MODE="false"
```

### 必要な値の生成・取得

#### 1. DBパスワード
- スクリプト実行後に表示されたパスワードを使用

#### 2. NEXTAUTH_SECRET（ランダム文字列）

```bash
# サーバー上で実行
openssl rand -base64 32
```

出力された文字列を`NEXTAUTH_SECRET`に設定。

#### 3. Steam API Key（必須）

1. https://steamcommunity.com/dev/apikey にアクセス
2. Steamアカウントでログイン
3. **Domain Name**に`あなたのPublic-IP`を入力（例: `123.456.789.012`）
4. 「Register」をクリック
5. 表示されたAPI Keyをコピーして`STEAM_API_KEY`に設定

#### 4. 保存

`Ctrl + O` → Enter → `Ctrl + X` でnanoエディタを終了。

---

## 5. アプリケーションの起動

### 依存関係のインストールとビルド

```bash
# サーバー上で実行（suisenディレクトリで）
npm install

# Prisma設定
npx prisma generate
npx prisma migrate deploy

# 本番ビルド
npm run build
```

### PM2でアプリケーション起動

```bash
# PM2で起動
pm2 start npm --name "gamestats" -- start

# 自動起動設定
pm2 save
pm2 startup
# 表示されたコマンドをコピペして実行（sudo ...で始まるコマンド）
```

### Nginxの起動

```bash
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 動作確認

ブラウザで以下にアクセス:
```
http://あなたのPublic-IP
```

✅ アプリケーションが表示されれば成功！

---

## 6. SSL証明書の設定（オプション）

HTTPSでアクセスできるようにします（推奨）。

### 前提条件
- ドメイン名を取得済み（無料: Freenom、有料: Namecheap等）
- ドメインのAレコードが`あなたのPublic-IP`を向いている

### Let's Encryptで無料SSL証明書を取得

```bash
# Certbotインストール
sudo apt install certbot python3-certbot-nginx -y

# SSL証明書取得（yourdomain.comを実際のドメインに変更）
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# 自動更新設定（証明書は90日で期限切れ）
sudo systemctl enable certbot.timer
```

### .envファイルを更新

```bash
nano .env
```

以下を変更:
```env
NEXTAUTH_URL="https://yourdomain.com"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
```

### アプリケーション再起動

```bash
pm2 restart gamestats
```

✅ HTTPSでアクセスできるようになりました！

---

## 7. メンテナンス

### アプリケーションの更新

```bash
# サーバー上で実行
cd ~/suisen

# 最新コードを取得
git pull origin main

# 依存関係更新
npm install

# DBマイグレーション（必要な場合）
npx prisma migrate deploy
npx prisma generate

# 再ビルド
npm run build

# 再起動
pm2 restart gamestats
```

### ログの確認

```bash
# アプリケーションログ
pm2 logs gamestats

# Nginxログ
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# PostgreSQLログ
sudo tail -f /var/log/postgresql/postgresql-14-main.log
```

### データベースのバックアップ

```bash
# バックアップ作成
pg_dump -U gamestats_user -d gamestats_db > backup_$(date +%Y%m%d).sql

# リストア（必要な場合）
psql -U gamestats_user -d gamestats_db < backup_20240101.sql
```

### 自動バックアップの設定

```bash
# 毎日午前3時にバックアップ
crontab -e

# 以下を追加
0 3 * * * pg_dump -U gamestats_user -d gamestats_db > ~/backups/backup_$(date +\%Y\%m\%d).sql
```

---

## 🎯 完成！

おめでとうございます！GameStatsアプリが**完全無料**でOCI上で動作しています。

### リソース使用状況

- **Compute**: VM.Standard.A1.Flex (4 OCPU, 24GB RAM) - **無料**
- **Block Storage**: 50GB - **無料**
- **Bandwidth**: 10TB/月まで - **無料**
- **Public IP**: 1個 - **無料**

### 月額コスト: $0 🎉

---

## トラブルシューティング

### Compute Instanceが作成できない（容量不足エラー）

**エラー**: "Out of capacity for shape VM.Standard.A1.Flex in availability domain AD-1"

**解決策**:
1. **別のAvailability Domainで試す**（最も簡単）
   - AD-1 → AD-2 または AD-3 に変更

2. **時間を置いて再試行**
   - 深夜や早朝、週末に試す

3. **自動リトライスクリプト**
   - `scripts/oci-arm-retry.sh`を使用（上記参照）

4. **別のリージョンで試す**
   - 東京 → 大阪、シンガポール等

詳細は「2. Compute Instanceの作成」セクションの「⚠️ エラー: "Out of capacity..."」を参照してください。

### アプリケーションが起動しない

```bash
# PM2ログを確認
pm2 logs gamestats

# 環境変数を確認
cat .env

# ポートが使用されているか確認
sudo netstat -tulpn | grep :3000
```

### データベース接続エラー

```bash
# PostgreSQLが起動しているか確認
sudo systemctl status postgresql

# 再起動
sudo systemctl restart postgresql

# 接続テスト
psql -U gamestats_user -d gamestats_db -h localhost
```

### Webページにアクセスできない

```bash
# Nginxが起動しているか確認
sudo systemctl status nginx

# 再起動
sudo systemctl restart nginx

# ファイアウォール確認
sudo ufw status
```

### 502 Bad Gateway

```bash
# Next.jsアプリが起動しているか確認
pm2 status

# 再起動
pm2 restart gamestats
```

---

## サポート

問題が発生した場合:
1. このガイドのトラブルシューティングセクションを確認
2. `docs/TROUBLESHOOTING.md`を確認
3. GitHubでIssueを作成

---

## 次のステップ

- [ ] 独自ドメインの取得とSSL証明書設定
- [ ] Google OAuth設定（ソーシャルログイン）
- [ ] お問い合わせフォームのメール送信設定
- [ ] Google AdSense設定（広告収益）
- [ ] 自動バックアップの設定
- [ ] Androidアプリ化（`docs/ANDROID_APP_GUIDE.md`参照）

---

**🎉 完全無料でGameStatsを運用できます！**

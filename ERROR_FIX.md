# ⚠️ エラー解決方法: "Environment variable not found: DATABASE_URL"

## 問題

`npx prisma db push` を実行すると以下のエラーが出る:

```
Error: Prisma schema validation - (get-config wasm)
Error code: P1012
error: Environment variable not found: DATABASE_URL.
  -->  prisma\schema.prisma:10
   |
 9 |   provider = "sqlite"
10 |   url      = env("DATABASE_URL")
   |

Validation Error Count: 1
```

## 原因

`.env` ファイルが作成されていないため、環境変数 `DATABASE_URL` が読み込めていません。

## 解決方法（即座に実行）

### ステップ1: .envファイルを作成

プロジェクトのルートディレクトリ（`suisen`フォルダ）で以下を実行:

**Windowsの場合（コマンドプロンプト）:**
```bash
copy .env.example .env
```

**Windowsの場合（PowerShell）:**
```powershell
Copy-Item .env.example .env
```

**Mac/Linuxの場合:**
```bash
cp .env.example .env
```

### ステップ2: .envファイルを確認

プロジェクトフォルダに `.env` ファイルができているか確認してください。

**エクスプローラー/Finder で確認:**
- `.env` ファイルが表示されない場合は、隠しファイルを表示する設定にしてください
- Windowsの場合: エクスプローラーの「表示」→「隠しファイル」をチェック
- Macの場合: Finder で `Cmd + Shift + .` を押す

### ステップ3: NEXTAUTH_SECRETを生成して設定

`.env` ファイルをテキストエディタ（VS Codeなど）で開き、
`NEXTAUTH_SECRET` の値を変更します。

**秘密鍵の生成:**

**Windowsの場合（PowerShell）:**
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

**Mac/Linuxの場合:**
```bash
openssl rand -base64 32
```

**オンラインで生成する場合:**
https://generate-secret.vercel.app/32

生成された文字列をコピーして、`.env` ファイルの以下の行を変更:

```env
NEXTAUTH_SECRET="your-secret-key-here-change-in-production"
```

↓ 変更後

```env
NEXTAUTH_SECRET="生成した秘密鍵をここに貼り付け"
```

### ステップ4: .envファイルを保存

忘れずに `.env` ファイルを保存してください（Ctrl+S または Cmd+S）。

### ステップ5: 再度Prismaコマンドを実行

```bash
npx prisma generate
npx prisma db push
```

### ステップ6: 成功の確認

以下のような出力が表示されれば成功です:

```
Environment variables loaded from .env
Prisma schema loaded from prisma\schema.prisma
Datasource "db": SQLite database

🚀  Your database is now in sync with your Prisma schema. Done in 250ms

✔ Generated Prisma Client (v5.22.0) to .\node_modules\@prisma\client in 120ms
```

また、プロジェクトフォルダ内に `prisma/dev.db` ファイルができているはずです。

---

## 完了後の次のステップ

データベースのセットアップが完了したら:

### 1. アプリを起動

```bash
npm run dev
```

### 2. ブラウザでアクセス

http://localhost:3000

### 3. 動作確認

- ホームページが表示されることを確認
- ゲーム検索機能を試す（Steam API設定後）
- 投稿作成機能を試す（ログイン後）

---

## まだエラーが出る場合

### `.env` ファイルが作成できない

**手動で作成する方法:**

1. VS Codeでプロジェクトフォルダを開く
2. 左側のファイルツリーで、プロジェクトのルートを右クリック
3. 「新規ファイル」を選択
4. ファイル名を `.env` と入力（ドットから始めることを忘れずに！）
5. 作成したファイルに以下の内容をコピペ:

```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here-change-in-production"

# Google OAuth (optional - 後で設定可能)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Twitter OAuth (optional - 後で設定可能)
TWITTER_CLIENT_ID="your-twitter-client-id"
TWITTER_CLIENT_SECRET="your-twitter-client-secret"

# Steam API (optional - 後で設定可能)
STEAM_API_KEY="your-steam-api-key"

# Admin emails (comma separated)
ADMIN_EMAILS="admin@example.com"

# Cache settings
CACHE_DURATION_SECONDS="300"

# Cron job authentication
CRON_SECRET="your-cron-secret-token"

# 広告設定（テストモード）
NEXT_PUBLIC_ADS_TEST_MODE="true"
NEXT_PUBLIC_ADSENSE_CLIENT_ID="ca-pub-XXXXXXXXXXXXXXXX"
```

6. `NEXTAUTH_SECRET` の値を[ステップ3](#ステップ3-nextauth_secretを生成して設定)で生成した秘密鍵に変更
7. ファイルを保存（Ctrl+S または Cmd+S）

### その他のエラー

他のエラーが発生した場合は、以下を参照:

- **詳細セットアップガイド**: `docs/SETUP.md`
- **トラブルシューティング**: `docs/SETUP.md` のセクション7
- **クイックスタート**: `QUICKSTART.md`

---

**この手順で解決できない場合は、以下の情報を添えて質問してください:**

1. 使用しているOS（Windows/Mac/Linux）
2. Node.jsのバージョン（`node --version` の出力）
3. 実行したコマンドとエラーメッセージの全文
4. `.env` ファイルが存在するか（`dir` または `ls -la` の出力）

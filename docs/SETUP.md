# GameStats セットアップガイド 🚀

このガイドでは、プログラミング初心者の方でもGameStatsアプリケーションを自分のパソコンで動かせるように、**超丁寧に**手順を説明します。

## 📋 目次

1. [必要なもの](#1-必要なもの)
2. [事前準備](#2-事前準備)
3. [プロジェクトのセットアップ](#3-プロジェクトのセットアップ)
4. [環境変数の設定](#4-環境変数の設定) ⭐ **重要！データベース設定の前に必須**
5. [データベースのセットアップ](#5-データベースのセットアップ)
6. [アプリケーションの起動](#6-アプリケーションの起動)
7. [トラブルシューティング](#7-トラブルシューティング)
8. [次のステップ](#8-次のステップ)

---

## 1. 必要なもの

### 1.1 ソフトウェア

以下のソフトウェアをインストールする必要があります:

#### ✅ Node.js (バージョン 18 以上)

**Node.jsとは?**
JavaScriptをパソコンで実行するためのソフトウェアです。

**インストール方法:**

1. [Node.js公式サイト](https://nodejs.org/) にアクセス
2. 「LTS」版 (推奨版) をダウンロード
3. ダウンロードしたファイルを実行してインストール
4. インストールが完了したら、ターミナル (Windowsならコマンドプロンプト) を開いて以下を実行:

```bash
node --version
```

**期待される出力:**
```
v18.x.x または v20.x.x
```

もし `v18.x.x` 以上が表示されたら成功です！

#### ✅ npm (Node.jsと一緒にインストールされます)

**npmとは?**
Node.jsのパッケージ管理ツールです。他の人が作ったプログラムを簡単にインストールできます。

**確認方法:**
```bash
npm --version
```

**期待される出力:**
```
9.x.x 以上
```

#### ✅ Git (任意、推奨)

**Gitとは?**
プログラムのバージョン管理ツールです。

**インストール方法:**

1. [Git公式サイト](https://git-scm.com/) にアクセス
2. お使いのOSに合わせてダウンロード
3. インストール

**確認方法:**
```bash
git --version
```

#### ✅ テキストエディタ (Visual Studio Code 推奨)

**VS Codeとは?**
プログラムを書くための高機能エディタです。

**インストール方法:**

1. [VS Code公式サイト](https://code.visualstudio.com/) にアクセス
2. ダウンロードしてインストール

### 1.2 アカウント登録 (後で設定可能)

以下のアカウントは、アプリの機能を完全に使うために必要ですが、**後で設定しても大丈夫**です。

- [ ] Google Cloud Platform アカウント (Google ログイン用)
- [ ] Twitter Developer アカウント (Twitter ログイン用)
- [ ] Steam API キー (ゲーム情報取得用)

---

## 2. 事前準備

### 2.1 プロジェクトのダウンロード

**方法1: Gitを使う場合 (推奨)**

ターミナルを開いて、プロジェクトを保存したいフォルダに移動し、以下を実行:

```bash
# プロジェクトをクローン
git clone <リポジトリURL>

# プロジェクトフォルダに移動
cd suisen
```

**方法2: ZIPファイルをダウンロードする場合**

1. GitHubのプロジェクトページで「Code」→「Download ZIP」をクリック
2. ZIPファイルを解凍
3. ターミナルで解凍したフォルダに移動

### 2.2 VS Codeでプロジェクトを開く

1. VS Codeを起動
2. 「ファイル」→「フォルダを開く」
3. プロジェクトフォルダ (suisen) を選択

---

## 3. プロジェクトのセットアップ

### 3.1 依存関係のインストール

プロジェクトに必要なライブラリをインストールします。

**ターミナルで以下を実行:**

```bash
npm install
```

**何が起こる?**
- `package.json` に記載されている全てのライブラリがダウンロードされます
- `node_modules` フォルダが作成されます

**所要時間:** 3-5分 (インターネット速度による)

**期待される出力:**
```
added XXX packages, and audited XXX packages in XXs

found 0 vulnerabilities
```

⚠️ **エラーが出た場合:**
- インターネット接続を確認
- Node.jsのバージョンを確認 (`node --version`)
- `npm cache clean --force` を実行してから再度 `npm install`

---

## 4. 環境変数の設定

⚠️ **超重要！** この手順は**データベース設定の前に**必ず実行してください！

### 4.1 環境変数とは?

環境変数は、APIキーやパスワードなど、秘密にしたい情報を保存する場所です。

### 4.2 .envファイルの作成

**ステップ1: テンプレートをコピー**

**Mac/Linuxの場合:**
```bash
cp .env.example .env
```

**Windowsの場合（コマンドプロンプト）:**
```bash
copy .env.example .env
```

**Windowsの場合（PowerShell）:**
```powershell
Copy-Item .env.example .env
```

✅ **確認方法:**
プロジェクトフォルダに `.env` ファイルができているはずです。

**ステップ2: .envファイルを編集**

VS Codeで `.env` ファイルを開きます。

### 4.3 必須の設定

以下の項目は**必ず**設定してください:

#### DATABASE_URL
```env
DATABASE_URL="file:./dev.db"
```
→ **そのままでOKです！** 変更不要

#### NEXTAUTH_URL
```env
NEXTAUTH_URL="http://localhost:3000"
```
→ **ローカル開発の場合、そのままでOK！** 変更不要

#### NEXTAUTH_SECRET
```env
NEXTAUTH_SECRET="your-secret-key-here-change-in-production"
```

⚠️ **この値は必ず変更してください！**

**秘密鍵の生成方法:**

**Mac/Linuxの場合:**
```bash
openssl rand -base64 32
```

**Windowsの場合 (opensslがない場合):**

方法1: PowerShellで生成
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

方法2: オンラインで生成
以下のサイトにアクセス:
https://generate-secret.vercel.app/32

生成された文字列をコピーして、`NEXTAUTH_SECRET` に貼り付けます。

**例:**
```env
NEXTAUTH_SECRET="j3k4h5g6f7d8s9a0p1o2i3u4y5t6r7e8="
```

### 4.4 OAuth設定 (オプション - 後で設定可能)

⚠️ **初回セットアップ時はスキップ可能です**

ログイン機能を使うには、GoogleとTwitterのAPIキーが必要ですが、**アプリを動かすだけなら後で設定しても大丈夫**です。

#### Google OAuth の設定 (後で設定する場合はスキップ)

<details>
<summary>クリックして展開</summary>

**ステップ1: Google Cloud Platformにアクセス**

1. [Google Cloud Console](https://console.cloud.google.com/) にアクセス
2. Googleアカウントでログイン

**ステップ2: プロジェクトを作成**

1. 画面上部の「プロジェクトを選択」をクリック
2. 「新しいプロジェクト」をクリック
3. プロジェクト名: `GameStats` (任意)
4. 「作成」をクリック

**ステップ3: OAuth同意画面の設定**

1. 左メニュー「APIとサービス」→「OAuth同意画面」
2. ユーザータイプ: 「外部」を選択
3. 「作成」をクリック
4. アプリ名: `GameStats`
5. ユーザーサポートメール: あなたのGmail
6. デベロッパーの連絡先: あなたのGmail
7. 「保存して次へ」を何度かクリック

**ステップ4: 認証情報の作成**

1. 左メニュー「認証情報」をクリック
2. 「認証情報を作成」→「OAuthクライアントID」
3. アプリケーションの種類: 「ウェブアプリケーション」
4. 名前: `GameStats Web Client`
5. 承認済みのリダイレクトURI:
   ```
   http://localhost:3000/api/auth/callback/google
   ```
6. 「作成」をクリック

**ステップ5: クライアントIDとシークレットをコピー**

1. 表示されたポップアップから:
   - クライアントID
   - クライアントシークレット
   をコピー

2. `.env` ファイルに貼り付け:
```env
GOOGLE_CLIENT_ID="あなたのクライアントID.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="あなたのクライアントシークレット"
```

</details>

#### Twitter OAuth の設定 (後で設定する場合はスキップ)

<details>
<summary>クリックして展開</summary>

**ステップ1: Twitter Developer Portalにアクセス**

1. [Twitter Developer Portal](https://developer.twitter.com/) にアクセス
2. Twitterアカウントでログイン
3. 「Sign up for Free Account」をクリック (初回のみ)

**ステップ2: アプリを作成**

1. 「Projects & Apps」→「Overview」
2. 「Create App」をクリック
3. アプリ名: `GameStats`
4. 「Complete」をクリック

**ステップ3: OAuth 2.0設定**

1. アプリの「Settings」タブ
2. 「Set up」をクリック (OAuth 2.0の下)
3. Type of App: `Web App`
4. Callback URL:
   ```
   http://localhost:3000/api/auth/callback/twitter
   ```
5. Website URL: `http://localhost:3000`
6. 「Save」をクリック

**ステップ4: クライアントIDとシークレットをコピー**

1. 「Keys and tokens」タブ
2. Client IDとClient Secretをコピー

3. `.env` ファイルに貼り付け:
```env
TWITTER_CLIENT_ID="あなたのクライアントID"
TWITTER_CLIENT_SECRET="あなたのクライアントシークレット"
```

</details>

### 4.5 Steam API の設定 (オプション - 後で設定可能)

⚠️ **ゲーム検索機能を使う場合のみ必要** - 初回はスキップ可能

<details>
<summary>クリックして展開</summary>

**ステップ1: Steam APIキーの取得**

1. [Steam Web API Key](https://steamcommunity.com/dev/apikey) にアクセス
2. Steamアカウントでログイン
3. Domain Name: `localhost` (開発用)
4. 「Register」をクリック
5. APIキーが表示される

**ステップ2: .envに追加**

```env
STEAM_API_KEY="あなたのSteam APIキー"
```

</details>

### 4.6 その他の設定 (オプション)

```env
# Itch.io API (現在未使用)
ITCH_API_KEY="your-itch-api-key"

# 管理者メールアドレス (カンマ区切り)
ADMIN_EMAILS="admin@example.com,youremail@gmail.com"

# キャッシュ期間 (秒)
CACHE_DURATION_SECONDS="300"

# Cron job認証 (キャッシュウォーミング用)
CRON_SECRET="your-cron-secret-token"

# 広告設定（テストモード）
NEXT_PUBLIC_ADS_TEST_MODE="true"
NEXT_PUBLIC_ADSENSE_CLIENT_ID="ca-pub-XXXXXXXXXXXXXXXX"
```

### 4.7 .envファイルの確認

保存したら、最低限以下の3つが設定されているか確認してください:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="（生成した秘密鍵）"
```

✅ これで環境変数の設定は完了です！次のステップに進みましょう。

---

## 5. データベースのセットアップ

⚠️ **注意:** 必ず先に `.env` ファイルを作成してから、この手順を実行してください！

### 5.1 Prismaとは?

Prismaは、データベースを簡単に扱うためのツールです。

### 5.2 Prismaの初期化

**ステップ1: Prismaクライアントの生成**

```bash
npx prisma generate
```

**何が起こる?**
- Prismaが `schema.prisma` を読み込む
- データベースにアクセスするためのコードを自動生成

**期待される出力:**
```
✔ Generated Prisma Client
```

**ステップ2: データベースの作成**

```bash
npx prisma db push
```

**何が起こる?**
- SQLiteデータベースファイル `dev.db` が作成される
- テーブル (User, Post, Like, Tag等) が作成される

**期待される出力:**
```
Environment variables loaded from .env
Prisma schema loaded from prisma\schema.prisma
Datasource "db": SQLite database

🚀  Your database is now in sync with your Prisma schema. Done in XXXms

✔ Generated Prisma Client
```

✅ **成功した場合:**
プロジェクトフォルダ内に `prisma/dev.db` ファイルができているはずです。

⚠️ **エラーが出た場合:**
「Environment variable not found: DATABASE_URL」というエラーが出た場合は、
→ `.env` ファイルが作成されていないか、`DATABASE_URL` が設定されていません
→ [セクション4](#4-環境変数の設定) に戻って `.env` ファイルを作成してください

### 5.3 データベースの確認 (任意)

Prisma Studioで、データベースをブラウザで確認できます。

```bash
npx prisma studio
```

**何が起こる?**
- ブラウザが自動的に開く (http://localhost:5555)
- データベースの内容を見たり編集したりできる

---

## 6. アプリケーションの起動

### 6.1 開発サーバーの起動

全ての設定が完了したら、アプリを起動しましょう！

```bash
npm run dev
```

**期待される出力:**
```
▲ Next.js 14.2.3
- Local:        http://localhost:3000
- Environments: .env

✓ Ready in 2.3s
```

### 6.2 ブラウザでアクセス

1. ブラウザを開く
2. 以下のURLにアクセス:
   ```
   http://localhost:3000
   ```

3. GameStatsのホームページが表示されたら **成功** です！🎉

### 6.3 初回ログイン

1. 右上の「ログイン」ボタンをクリック
2. 「Googleでログイン」または「Twitterでログイン」をクリック
3. 認証画面で承認
4. アプリにリダイレクトされる
5. あなたのユーザー名が右上に表示されたら成功！

---

## 7. トラブルシューティング

### 問題1: `npm install` でエラーが出る

**症状:**
```
npm ERR! code ELIFECYCLE
```

**解決方法:**

1. Node.jsのバージョン確認:
   ```bash
   node --version
   ```
   v18以上であることを確認

2. npmのキャッシュをクリア:
   ```bash
   npm cache clean --force
   ```

3. `node_modules` と `package-lock.json` を削除して再インストール:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

### 問題2: `npx prisma db push` でエラーが出る

**症状:**
```
Error: P1003: Database `dev.db` does not exist
```

**解決方法:**

1. `.env` ファイルが存在するか確認
2. `DATABASE_URL="file:./dev.db"` が正しいか確認
3. `prisma` フォルダが存在するか確認
4. もう一度実行:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

### 問題3: Googleログインができない

**症状:**
ログインボタンを押してもエラーが出る

**解決方法:**

1. `.env` の `GOOGLE_CLIENT_ID` と `GOOGLE_CLIENT_SECRET` が正しいか確認
2. Google Cloud Consoleで、リダイレクトURIが正しいか確認:
   ```
   http://localhost:3000/api/auth/callback/google
   ```
3. `NEXTAUTH_SECRET` が設定されているか確認
4. サーバーを再起動:
   ```bash
   # Ctrl + C でサーバーを停止
   npm run dev
   ```

### 問題4: `npm run dev` で「Port 3000 is already in use」

**症状:**
ポート3000が既に使用されている

**解決方法:**

**方法1: 既存のプロセスを停止**

Windowsの場合:
```bash
netstat -ano | findstr :3000
taskkill /PID <プロセスID> /F
```

Mac/Linuxの場合:
```bash
lsof -ti:3000 | xargs kill -9
```

**方法2: 別のポートを使用**

```bash
npm run dev -- -p 3001
```

ブラウザで `http://localhost:3001` にアクセス

### 問題5: Steam APIが動かない

**症状:**
ゲーム検索で結果が表示されない

**解決方法:**

1. `.env` の `STEAM_API_KEY` が設定されているか確認
2. Steam APIキーが有効か確認
3. インターネット接続を確認
4. ブラウザのコンソール (F12) でエラーを確認

### 問題6: ビルドエラー (Framer Motion関連)

**症状:**
```
Error: Could not find the module "framer-motion/dist/es/index.mjs"
```

**解決方法:**

この問題は既に修正済みですが、もし発生した場合:

1. `.next` フォルダを削除:
   ```bash
   rm -rf .next
   ```

2. 再ビルド:
   ```bash
   npm run build
   ```

### 問題7: データベースが空っぽ

**症状:**
投稿やユーザーが何も表示されない

**これは正常です！**

初回起動時、データベースは空です。

**解決方法:**
1. ログインする
2. ゲームを検索する
3. 投稿を作成する

---

## 8. 次のステップ

### 8.1 管理者権限を取得

1. データベースを開く:
   ```bash
   npx prisma studio
   ```

2. `User` テーブルを開く
3. あなたのユーザーを見つける
4. `role` を `"USER"` から `"ADMIN"` に変更
5. 保存

6. アプリを再読み込み
7. ヘッダーに「管理パネル」リンクが表示される

### 8.2 アプリの機能を試す

以下の機能を試してみましょう:

- [ ] ゲーム検索
- [ ] 投稿作成
- [ ] いいね
- [ ] 通報
- [ ] Twitter共有 (スクリーンショット)
- [ ] 通知確認
- [ ] 設定変更
- [ ] 管理パネル (管理者のみ)

### 8.3 カスタマイズ

- `tailwind.config.ts` でカラーテーマを変更
- `app/layout.tsx` でアプリ名を変更
- `public/` フォルダにロゴ画像を追加

### 8.4 本番デプロイ

準備ができたら、以下のガイドを参照:

- **Vercelデプロイ**: [Vercel公式ガイド](https://vercel.com/docs)
- **Oracle Cloudデプロイ**: `docs/OPERATIONAL_GUIDE.md` を参照

---

## 🎉 完了！

お疲れ様でした！GameStatsアプリが正常に動作しているはずです。

**質問がある場合:**
- `docs/OPERATIONAL_GUIDE.md` で運用ガイドを確認
- `agents.md` で技術詳細を確認
- GitHubのIssuesで質問

**楽しい開発を！** 🚀

---

## 📚 参考資料

- [Next.js 公式ドキュメント](https://nextjs.org/docs)
- [Prisma 公式ドキュメント](https://www.prisma.io/docs)
- [NextAuth.js 公式ドキュメント](https://next-auth.js.org/)
- [Tailwind CSS 公式ドキュメント](https://tailwindcss.com/docs)
- [React Query 公式ドキュメント](https://tanstack.com/query/latest)

---

**最終更新**: 2025-01-01
**バージョン**: 1.0.0

# GameStats - 完全セットアップガイド 🚀

このガイドでは、GameStatsプロジェクトを**ゼロから始めて、Androidアプリまでビルドする**完全な手順を説明します。

## 📋 目次

1. [このガイドについて](#1-このガイドについて)
2. [前提条件](#2-前提条件)
3. [プロジェクトのセットアップ](#3-プロジェクトのセットアップ)
4. [開発環境の構築](#4-開発環境の構築)
5. [ビルド手順](#5-ビルド手順)
6. [Android開発環境のセットアップ](#6-android開発環境のセットアップ)
7. [Androidアプリのビルド](#7-androidアプリのビルド)
8. [本番デプロイ](#8-本番デプロイ)
9. [トラブルシューティング](#9-トラブルシューティング)

---

## 1. このガイドについて

### 対象者
- プログラミング初心者〜中級者
- Next.js、React、Prismaの基礎知識がある方
- Androidアプリを開発したい方

### このガイドで達成できること
✅ ローカルで開発サーバーを起動
✅ Web版をビルド（Cloudflare Pagesにデプロイ可能）
✅ APIサーバーをビルド（自宅サーバーにデプロイ可能）
✅ Androidアプリをビルド（APKファイル生成）
✅ Google Playストアに公開準備完了

### 所要時間
- **初回セットアップ**: 約1〜2時間
- **Android環境構築**: 約30分〜1時間
- **初回ビルド**: 約10〜20分

---

## 2. 前提条件

### 2.1 必須ソフトウェア

#### Node.js 18以上

```bash
# バージョン確認
node -v
# v18.x.x または v20.x.x が必要

# インストールされていない場合
# macOS (Homebrew)
brew install node@18

# Windows (公式サイト)
# https://nodejs.org/ja/ からダウンロード

# Linux (Ubuntu/Debian)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

#### Git

```bash
# バージョン確認
git --version

# インストールされていない場合
# macOS
brew install git

# Windows
# https://git-scm.com/download/win からダウンロード

# Linux
sudo apt install git
```

#### テキストエディタ

**推奨**: Visual Studio Code
https://code.visualstudio.com/

**推奨拡張機能**:
- ESLint
- Prettier
- Prisma
- Tailwind CSS IntelliSense

---

## 3. プロジェクトのセットアップ

### 3.1 リポジトリのクローン

```bash
# プロジェクトをクローン
git clone https://github.com/birdrock926/suisen.git

# ディレクトリに移動
cd suisen
```

### 3.2 依存関係のインストール

```bash
# パッケージをインストール（初回は5〜10分かかります）
npm install
```

**実行内容**:
- Node.jsパッケージのダウンロード
- Prismaクライアントの自動生成（`postinstall`スクリプト）

**成功のサイン**:
```
✔ Generated Prisma Client to ./node_modules/@prisma/client
```

---

## 4. 開発環境の構築

### 4.1 環境変数ファイルの作成

```bash
# .env.exampleをコピー
cp .env.example .env
```

### 4.2 環境変数の設定

`.env`ファイルを開いて、以下を設定します：

```env
# ===== データベース =====
# 開発環境はSQLiteを使用（デフォルトのまま）
DATABASE_URL="file:./dev.db"

# ===== NextAuth =====
# ランダムな秘密鍵を生成
NEXTAUTH_SECRET="<ここに秘密鍵を入力>"
NEXTAUTH_URL="http://localhost:3000"

# ===== Google OAuth（オプション） =====
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# ===== Twitter OAuth（オプション） =====
TWITTER_CLIENT_ID=""
TWITTER_CLIENT_SECRET=""

# ===== 管理者メールアドレス =====
ADMIN_EMAILS="your-email@example.com"

# ===== ビルドターゲット（開発時は不要） =====
# NEXT_PUBLIC_BUILD_TARGET="web"
# NEXT_PUBLIC_APP_URL="http://localhost:3000"
# NEXT_PUBLIC_API_URL=""
```

#### NEXTAUTH_SECRETの生成

**macOS/Linux**:
```bash
openssl rand -base64 32
```

**Windows (PowerShell)**:
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

生成された文字列を`NEXTAUTH_SECRET`にコピーしてください。

#### OAuth設定（オプション）

認証機能を使う場合は、以下のリンクから設定してください：

**Google OAuth:**
1. [Google Cloud Console](https://console.cloud.google.com/)
2. 新規プロジェクト作成
3. 「APIとサービス」→「認証情報」→「OAuth 2.0クライアントID」
4. リダイレクトURI: `http://localhost:3000/api/auth/callback/google`

**Twitter OAuth:**
1. [Twitter Developer Portal](https://developer.twitter.com/)
2. アプリ作成
3. OAuth 2.0設定
4. コールバックURL: `http://localhost:3000/api/auth/callback/twitter`

### 4.3 データベースのセットアップ

```bash
# Prismaクライアントを生成（既に実行済みの場合はスキップ可）
npx prisma generate

# データベースを作成（SQLiteファイルが生成される）
npx prisma db push
```

**成功のサイン**:
```
✔ Generated Prisma Client
Your database is now in sync with your Prisma schema.
```

**生成されるファイル**:
- `prisma/dev.db` - SQLiteデータベース
- `prisma/dev.db-journal` - SQLiteジャーナル

---

## 5. ビルド手順

### 5.1 開発サーバーの起動

```bash
# 開発サーバーを起動
npm run dev
```

ブラウザで http://localhost:3000 を開いてください。

**成功のサイン**:
```
✓ Ready in 2.3s
○ Compiling / ...
✓ Compiled / in 1.5s
```

**確認項目**:
- ✅ トップページが表示される
- ✅ ゲーム検索が動作する
- ✅ ログインボタンが表示される

開発サーバーを停止する場合は `Ctrl + C`

---

### 5.2 Web版のビルド（Cloudflare Pages用）

Web版は**静的ファイル**として生成されます。

```bash
# Web版をビルド
npm run build:web
```

**実行内容**:
1. Next.jsが静的HTMLを生成
2. `out-web/`ディレクトリに出力
3. JavaScript、CSS、画像を最適化

**所要時間**: 約3〜5分

**成功のサイン**:
```
✓ Compiled successfully
✓ Generating static pages (26/26)
✓ Finalizing page optimization

Export successful. Files written to /path/to/suisen/out-web
```

**生成されるファイル**:
```
out-web/
├── index.html
├── _next/
│   ├── static/
│   └── ...
├── games.html
├── feed.html
└── ...
```

このディレクトリをCloudflare Pagesにアップロードできます。

---

### 5.3 APIサーバーのビルド（自宅サーバー用）

APIサーバーは**動的なバックエンド**です。

```bash
# APIサーバーをビルド
npm run build:api
```

**実行内容**:
1. Next.js APIルートをビルド
2. `.next/`ディレクトリに出力
3. データベース接続、認証、投稿APIなどを含む

**所要時間**: 約2〜3分

**成功のサイン**:
```
✓ Compiled successfully
Route (app)                              Size     First Load JS
ƒ /api/posts                             0 B                0 B
ƒ /api/auth/[...nextauth]                0 B                0 B
...
```

**起動方法**:
```bash
# 本番モードで起動
npm run start:api

# ポート3001でAPIサーバーが起動
```

---

### 5.4 Native版のビルド（Android/iOS用）

Native版は**Capacitor用の静的ファイル**です。

```bash
# Native版をビルド
npm run build:native
```

**実行内容**:
1. モバイル向けに最適化された静的ファイルを生成
2. `out-native/`ディレクトリに出力
3. CapacitorがAPKに梱包するファイル

**所要時間**: 約3〜5分

**成功のサイン**:
```
Export successful. Files written to /path/to/suisen/out-native
```

**次のステップ**: Capacitorと同期（後述）

---

## 6. Android開発環境のセットアップ

### 6.1 Java Development Kit (JDK) のインストール

Android開発には**JDK 17**が必要です。

#### macOS

```bash
# Homebrewでインストール
brew install openjdk@17

# パスを設定
echo 'export PATH="/opt/homebrew/opt/openjdk@17/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc

# 確認
java -version
# openjdk version "17.x.x"
```

#### Windows

1. [Adoptium](https://adoptium.net/)からJDK 17をダウンロード
2. インストーラーを実行
3. 環境変数`JAVA_HOME`を設定:
   ```
   C:\Program Files\Eclipse Adoptium\jdk-17.x.x
   ```

#### Linux (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install openjdk-17-jdk

# 確認
java -version
```

---

### 6.2 Android Studio のインストール

#### ダウンロード

https://developer.android.com/studio

**推奨バージョン**: 最新安定版（2024年時点: Hedgehog以降）

#### インストール手順

**macOS/Windows**:
1. インストーラーをダウンロード
2. 実行してデフォルト設定でインストール
3. 初回起動時に「Standard」セットアップを選択

**Linux**:
```bash
# ダウンロード（例: Ubuntuの場合）
wget https://redirector.gvt1.com/edgedl/android/studio/ide-zips/2024.x.x/android-studio-2024.x.x-linux.tar.gz

# 解凍
tar -xzf android-studio-*.tar.gz

# 起動
./android-studio/bin/studio.sh
```

#### 初回セットアップ

1. **SDK Components Setup**
   - Android SDK
   - Android SDK Platform
   - Android Virtual Device

2. **SDK Managerで追加インストール**（必須）
   - Android SDKをクリック
   - 「SDK Platforms」タブ:
     - ✅ Android 13 (API 33) または最新
   - 「SDK Tools」タブ:
     - ✅ Android SDK Build-Tools
     - ✅ Android SDK Command-line Tools
     - ✅ Android Emulator
     - ✅ Android SDK Platform-Tools

---

### 6.3 環境変数の設定

#### macOS/Linux

```bash
# ~/.zshrc または ~/.bashrc に追加
export ANDROID_HOME=$HOME/Library/Android/sdk  # macOS
# または
export ANDROID_HOME=$HOME/Android/Sdk  # Linux

export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin

# 設定を反映
source ~/.zshrc
# または
source ~/.bashrc

# 確認
echo $ANDROID_HOME
adb --version
```

#### Windows

1. 「システム環境変数の編集」を開く
2. 「環境変数」をクリック
3. 「新規」をクリックして追加:
   ```
   変数名: ANDROID_HOME
   変数値: C:\Users\<ユーザー名>\AppData\Local\Android\Sdk
   ```
4. Pathに以下を追加:
   ```
   %ANDROID_HOME%\platform-tools
   %ANDROID_HOME%\cmdline-tools\latest\bin
   ```

#### 確認

```bash
# コマンドプロンプト/ターミナルで
adb --version
# Android Debug Bridge version x.x.x
```

---

## 7. Androidアプリのビルド

### 7.1 Capacitorプロジェクトの初期化

#### Androidプロジェクトを追加（初回のみ）

```bash
# Androidプロジェクトを追加
npm run android:init
```

**実行内容**:
- `android/`ディレクトリが生成される
- Gradleプロジェクトファイルが作成される

**成功のサイン**:
```
✔ Adding native android project in android in 2.34s
✔ Syncing Gradle
```

---

### 7.2 Native版をCapacitorに同期

```bash
# Native版をビルド
npm run build:native

# Capacitorに同期
npx cap sync android
```

**実行内容**:
1. `out-native/`の内容を`android/app/src/main/assets/public/`にコピー
2. Capacitorプラグインを同期
3. Gradleの依存関係を更新

**所要時間**: 約1〜2分

---

### 7.3 Android Studioでプロジェクトを開く

```bash
# Android Studioを起動
npm run android:open
```

**または手動で開く**:
1. Android Studioを起動
2. 「Open」をクリック
3. `suisen/android`ディレクトリを選択

**初回起動時**:
- Gradleの同期が自動実行される（5〜10分）
- 依存関係のダウンロード

**成功のサイン**:
```
Gradle sync finished in X s
BUILD SUCCESSFUL
```

---

### 7.4 エミュレーターまたは実機で実行

#### エミュレーターの作成（初回のみ）

1. Android Studioで「Device Manager」を開く
2. 「Create Device」をクリック
3. デバイスを選択（例: Pixel 7）
4. システムイメージを選択（例: API 33）
5. 「Finish」をクリック

#### アプリの実行

1. Android Studioでデバイスを選択
2. 「Run」ボタン（▶︎）をクリック

**成功のサイン**:
- エミュレーターまたは実機でアプリが起動
- GameStatsのホーム画面が表示

**確認項目**:
- ✅ アプリが起動する
- ✅ ゲーム検索が動作する
- ✅ 画面遷移がスムーズ
- ✅ ログイン機能が動作する

---

### 7.5 APKファイルの生成（配布用）

#### デバッグAPKの生成

```bash
cd android
./gradlew assembleDebug

# 生成されたAPK
# android/app/build/outputs/apk/debug/app-debug.apk
```

#### リリースAPKの生成（署名付き）

**1. キーストアの作成**:

```bash
keytool -genkey -v -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

**2. Android Studioで署名設定**:

1. 「Build」→「Generate Signed Bundle / APK」
2. 「APK」を選択
3. キーストアファイルを選択
4. パスワードを入力
5. 「release」を選択
6. 「Finish」をクリック

**生成されたAPK**:
```
android/app/build/outputs/apk/release/app-release.apk
```

このAPKファイルをGoogle Play Consoleにアップロードできます。

---

## 8. 本番デプロイ

### 8.1 Web版のデプロイ（Cloudflare Pages）

#### 手順

```bash
# 1. Web版をビルド
npm run build:web

# 2. Wrangler CLIをインストール（初回のみ）
npm install -g wrangler

# 3. Cloudflareにログイン
wrangler login

# 4. デプロイ
wrangler pages deploy out-web --project-name=gamestats
```

**または、ダッシュボードから手動アップロード**:
1. https://dash.cloudflare.com/
2. Pages → 「Create a project」→「Upload assets」
3. `out-web`ディレクトリをドラッグ&ドロップ

**デプロイ先URL**:
```
https://gamestats.pages.dev
```

---

### 8.2 APIサーバーのデプロイ（自宅サーバー）

詳細は [`HOME_SERVER_SETUP.md`](./HOME_SERVER_SETUP.md) を参照してください。

**要約**:
1. 自宅サーバー（Ubuntu推奨）にNode.js、PostgreSQLをインストール
2. プロジェクトをクローン
3. 環境変数を本番用に設定
4. `npm run build:api`でビルド
5. `pm2`で起動
6. Cloudflare Tunnelで公開

**月額コスト**: ¥150〜¥200（電気代のみ）

---

### 8.3 Androidアプリの公開（Google Play）

#### 手順

1. **Google Play Console**にアクセス
   https://play.google.com/console/

2. **新規アプリを作成**
   - アプリ名: GameStats
   - デフォルト言語: 日本語
   - アプリまたはゲーム: アプリ
   - 無料または有料: 無料

3. **ストアの掲載情報を入力**
   - アプリアイコン（512×512）
   - スクリーンショット（4〜8枚）
   - 説明文

4. **AABファイルをアップロード**

```bash
# AAB（Android App Bundle）をビルド
cd android
./gradlew bundleRelease

# 生成されたAAB
# android/app/build/outputs/bundle/release/app-release.aab
```

5. **Google Play Consoleでアップロード**
   - 「制作」→「リリース」→「制作版」
   - AABファイルをアップロード
   - 審査に提出

**審査期間**: 通常1〜3日

---

## 9. トラブルシューティング

### 9.1 よくある問題

#### ❌ `npm install`が失敗する

**原因**: Node.jsのバージョンが古い

**解決策**:
```bash
# Node.jsのバージョンを確認
node -v

# 18以上でない場合はアップグレード
# macOS
brew upgrade node

# Windows/Linux
# 公式サイトから最新版をダウンロード
```

---

#### ❌ Prismaエラー: `can't reach database server`

**原因**: データベースファイルが存在しない

**解決策**:
```bash
# データベースを再作成
npx prisma db push

# Prismaクライアントを再生成
npx prisma generate
```

---

#### ❌ Android Studio: `SDK location not found`

**原因**: `ANDROID_HOME`が設定されていない

**解決策**:
```bash
# macOS/Linux
export ANDROID_HOME=$HOME/Library/Android/sdk
echo 'export ANDROID_HOME=$HOME/Library/Android/sdk' >> ~/.zshrc

# Windows
# システム環境変数で ANDROID_HOME を設定
```

---

#### ❌ Capacitor同期エラー: `Capacitor could not find`

**原因**: Native版がビルドされていない

**解決策**:
```bash
# Native版を先にビルド
npm run build:native

# その後、同期
npx cap sync android
```

---

#### ❌ ビルドエラー: `Type error in route.ts`

**原因**: 型定義が古い

**解決策**:
```bash
# 依存関係を再インストール
rm -rf node_modules package-lock.json
npm install

# Prismaクライアントを再生成
npx prisma generate
```

---

### 9.2 開発中のヒント

#### Hot Reload（自動リロード）

開発サーバー起動中は、ファイルを保存すると自動的にブラウザが更新されます。

#### Prisma Studioでデータを確認

```bash
npx prisma studio
```

ブラウザで http://localhost:5555 が開き、データベースの内容をGUIで確認できます。

#### ログの確認

```bash
# 開発サーバーのログ
npm run dev
# コンソールにログが表示される

# Android Studio
# 「Logcat」タブでアプリのログを確認
```

---

## 10. 次のステップ

### 学習リソース

- **Next.js公式ドキュメント**: https://nextjs.org/docs
- **Prisma公式ドキュメント**: https://www.prisma.io/docs
- **Capacitor公式ドキュメント**: https://capacitorjs.com/docs
- **Android公式ガイド**: https://developer.android.com/

### プロジェクトのカスタマイズ

1. **デザインの変更**: `tailwind.config.ts`でカラーを変更
2. **機能の追加**: `app/api/`に新しいAPIを追加
3. **ページの追加**: `app/`に新しいページを追加

### コミュニティ

- **GitHub Issues**: バグ報告や機能リクエスト
- **GitHub Discussions**: 質問や議論

---

## 📚 関連ドキュメント

| ドキュメント | 説明 |
|------------|------|
| [`README.md`](./README.md) | プロジェクト概要 |
| [`DEVELOPMENT.md`](./DEVELOPMENT.md) | 詳細な開発ガイド |
| [`HOME_SERVER_SETUP.md`](./HOME_SERVER_SETUP.md) | 自宅サーバーデプロイガイド |
| [`docs/ANDROID_APP_GUIDE.md`](./docs/ANDROID_APP_GUIDE.md) | Androidアプリ詳細ガイド |
| [`docs/TROUBLESHOOTING.md`](./docs/TROUBLESHOOTING.md) | トラブルシューティング |

---

## ✅ チェックリスト

完了したらチェックを入れてください：

- [ ] Node.js 18以上をインストール
- [ ] Gitをインストール
- [ ] プロジェクトをクローン
- [ ] `npm install`を実行
- [ ] `.env`ファイルを作成
- [ ] `NEXTAUTH_SECRET`を生成
- [ ] データベースをセットアップ
- [ ] 開発サーバーを起動（http://localhost:3000）
- [ ] Web版をビルド（`npm run build:web`）
- [ ] JDK 17をインストール
- [ ] Android Studioをインストール
- [ ] Android SDKをセットアップ
- [ ] `ANDROID_HOME`を設定
- [ ] Androidプロジェクトを初期化
- [ ] Native版をビルド
- [ ] Capacitorを同期
- [ ] Android Studioでアプリを実行
- [ ] エミュレーターまたは実機で動作確認

すべてチェックが入ったら、あなたは**GameStatsのフルスタック開発者**です！🎉

---

**最終更新**: 2025-11-13
**対応バージョン**: Next.js 14.2.33, Capacitor 6.0.0

**質問がある場合**: GitHubのIssuesまたはDiscussionsで聞いてください。

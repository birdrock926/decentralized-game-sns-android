# GameStats Android/iOS アプリ化ガイド（2024年最新版・Windows対応）

このガイドでは、GameStatsアプリをAndroid/iOSアプリに変換する手順を、**Windows環境を想定して**すべて説明します。

> **📌 重要**: このガイドは**統合ブランチ（`claude/fix-steam-cors-errors-011CV63J4w39xKg8RTj5hsKd`）**用です。
> Android専用ブランチ（`claude/suisen-native-011CV63J4w39xKg8RTj5hsKd`）では設定がさらにシンプルになります。

---

## 🎯 アプリの動作方式

GameStatsアプリは**静的ビルドモード（推奨）**で動作します：

### 静的ビルドモード（現在の設定）✅

- **概要**: 静的ファイル（HTML/CSS/JS）をアプリに同梱し、APIのみサーバーと通信
- **ビルド出力**: `out-native/` ディレクトリ
- **通信量**: 少ない（投稿CRUD、Steam APIなどのみ）
- **メリット**:
  - 通信量が少ない（普通のネイティブアプリと同じレベル）
  - 高速なUI（ページ遷移は即座）
  - 一部オフライン対応可能
- **デメリット**:
  - UI更新にはアプリ更新が必要（Google Play審査あり）

### Web版との違い

| 項目 | Web版 | Android/iOS版 |
|------|------|--------------|
| デプロイ先 | Cloudflare Pages | Google Play / App Store |
| Steam API | Cloudflare Workers経由（CORS対策） | 直接呼び出し（CORS制限なし） |
| 広告 | Google AdSense | AdMob |
| 設定ファイル | `.env`（Web専用設定） | `.env`（Android専用設定） |

---

## 📋 目次

1. [前提条件](#前提条件)
2. [ステップ1: 環境準備](#ステップ1-環境準備)
3. [ステップ2: プロジェクトセットアップ](#ステップ2-プロジェクトセットアップ)
4. [ステップ3: 環境変数の設定](#ステップ3-環境変数の設定)
5. [ステップ4: 静的ビルドとCapacitor同期](#ステップ4-静的ビルドとcapacitor同期)
6. [ステップ5: Android Studioでビルド](#ステップ5-android-studioでビルド)
7. [ステップ6: 実機テスト](#ステップ6-実機テスト)
8. [ステップ7: リリースビルド](#ステップ7-リリースビルド)
9. [ステップ8: Google Play公開](#ステップ8-google-play公開)
10. [トラブルシューティング](#トラブルシューティング)

---

## 前提条件

### 必要なソフトウェア

#### Windows環境の場合

1. **Node.js**: v18以上
   - https://nodejs.org/ からダウンロード
   - インストール時に「Add to PATH」にチェック

2. **Java Development Kit (JDK)**: v17以上
   - https://adoptium.net/ からTemurin JDK 17をダウンロード
   - 環境変数`JAVA_HOME`を設定（例: `C:\Program Files\Eclipse Adoptium\jdk-17.0.9.9-hotspot`）

3. **Android Studio**: 最新版（Hedgehog以降）
   - https://developer.android.com/studio
   - インストール時に「Android SDK」「Android Virtual Device」にチェック

4. **Git for Windows**（既にインストール済みの場合はスキップ）
   - https://git-scm.com/download/win

#### インストール確認（コマンドプロンプトで実行）

```cmd
node --version
REM v18.0.0以上であればOK

java --version
REM openjdk 17以上であればOK

git --version
REM git version 2.x.x であればOK
```

### Android Studioの初期設定

1. Android Studioを起動
2. 初回起動時に「Standard」インストールを選択
3. Android SDK（API 33以上）がインストールされることを確認
4. SDK Managerで以下を確認:
   - Android SDK Platform 33（またはそれ以上）
   - Android SDK Build-Tools
   - Android Emulator

### 環境変数の設定（Windows）

1. **ANDROID_HOME**を設定:
   - スタートメニュー → 「環境変数を編集」で検索
   - 「システム環境変数」→「新規」
   - 変数名: `ANDROID_HOME`
   - 変数値: `C:\Users\<ユーザー名>\AppData\Local\Android\Sdk`

2. **PATH**に追加:
   - 「Path」変数を選択 → 「編集」
   - 「新規」で以下を追加:
     ```
     %ANDROID_HOME%\platform-tools
     %ANDROID_HOME%\tools
     %ANDROID_HOME%\tools\bin
     ```

3. コマンドプロンプトを**再起動**して確認:
   ```cmd
   adb version
   REM Android Debug Bridge version x.x.x が表示されればOK
   ```

---

## ステップ1: 環境準備

### 1-1. リポジトリのクローン（既に完了している場合はスキップ）

```cmd
git clone <repository-url>
cd suisen
```

### 1-2. ブランチの確認

```cmd
git branch
```

**統合ブランチ**を使用している場合:
- `claude/fix-steam-cors-errors-011CV63J4w39xKg8RTj5hsKd`

**Android専用ブランチ**を使用する場合:
- `claude/suisen-native-011CV63J4w39xKg8RTj5hsKd`
- こちらのブランチは設定がAndroid専用に最適化されています

ブランチを切り替える場合:
```cmd
git checkout claude/suisen-native-011CV63J4w39xKg8RTj5hsKd
```

---

## ステップ2: プロジェクトセットアップ

### 自動セットアップ（Windows）

Windowsの場合、自動セットアップスクリプトを実行します:

```cmd
cd scripts
android-setup.bat
```

このスクリプトが以下を自動実行します:
- ✅ Node.js / npm のバージョン確認
- ✅ Capacitor依存関係のインストール
- ✅ Androidプラットフォームの追加
- ✅ Android Studioの確認

### 手動セットアップ（スクリプトが失敗する場合）

```cmd
REM 1. 依存関係のインストール
npm install

REM 2. Androidプラットフォームの追加
npx cap add android
```

---

## ステップ3: 環境変数の設定

### 3-1. .env ファイルの作成

プロジェクトルートに`.env`ファイルを作成します:

```cmd
copy .env.example .env
```

### 3-2. .env ファイルの編集

`.env`ファイルをテキストエディタで開いて、以下の設定を行います:

#### **統合ブランチの場合**

```env
# ==============================================
# ✅ 必須設定
# ==============================================

# ----- APIサーバーURL -----
# 自宅サーバーのCloudflare Tunnel経由のURL
NEXT_PUBLIC_API_URL="https://api.yourdomain.com"

# ----- NextAuth（認証）-----
NEXTAUTH_URL="https://api.yourdomain.com"
NEXTAUTH_SECRET="ここに openssl rand -base64 32 で生成した値を入れる"

# ----- Google OAuth -----
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# ----- 管理者メールアドレス -----
ADMIN_EMAILS="admin@example.com"

# ----- CORS許可オリジン -----
ALLOWED_ORIGINS="capacitor://localhost,ionic://localhost"

# ==============================================
# 📱 Android/iOS版のみ必要な設定
# ==============================================

# ----- AdMob設定（本番環境では実際のIDに置き換える） -----
NEXT_PUBLIC_ADMOB_APP_ID="ca-app-pub-XXXXX~YYYYY"
NEXT_PUBLIC_ADMOB_NATIVE_ID="ca-app-pub-XXXXX/YYYYYYY1"
NEXT_PUBLIC_ADMOB_REWARD_ID="ca-app-pub-XXXXX/YYYYYYY2"
NEXT_PUBLIC_ADMOB_BANNER_ID="ca-app-pub-XXXXX/YYYYYYY3"

# テストモード（開発時はtrue、本番はfalse）
NEXT_PUBLIC_ADS_TEST_MODE="true"
```

#### **Android専用ブランチの場合**

Android専用ブランチ（`claude/suisen-native-011CV63J4w39xKg8RTj5hsKd`）を使用している場合、`.env.example`にはAndroid/iOSに必要な設定のみが記載されています。Web版専用の設定（Steam API Proxy、Google AdSense等）は含まれません。

### 3-3. APIサーバーの設定

`NEXT_PUBLIC_API_URL`には、自宅サーバーのCloudflare Tunnel経由のURLを設定します。

例:
```
NEXT_PUBLIC_API_URL="https://gamestats-api.your-tunnel.com"
```

### 3-4. 重要: Steam API Proxyは不要

**Android/iOS版では`NEXT_PUBLIC_STEAM_PROXY_URL`の設定は不要です。**

理由:
- Web版: ブラウザのCORS制限があるため、Cloudflare Workers経由でSteam APIを呼び出す
- Android/iOS版: Capacitor WebViewではCORS制限が緩いため、直接Steam APIを呼び出せる

---

## ステップ4: 静的ビルドとCapacitor同期

### 4-1. 静的ファイルのビルド

Android/iOS版用の静的ファイルを生成します:

```cmd
npm run build:native
```

このコマンドは以下を実行します:
- `NEXT_PUBLIC_BUILD_TARGET=static-native`を設定
- Next.jsで静的ファイルをビルド
- `out-native/`ディレクトリに出力

**重要**: `npm run build`ではなく、必ず`npm run build:native`を使用してください。

### 4-2. capacitor.config.ts の確認

`capacitor.config.ts`が以下のようになっていることを確認:

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gamestats.app',
  appName: 'GameStats',
  webDir: 'out-native',  // ← Native用静的ファイルのディレクトリ
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
    // url は設定しない（ローカルモード）
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#1a1a2e',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#1a1a2e',
    },
  },
};

export default config;
```

**重要ポイント**:
- `webDir: 'out-native'` - Native用の静的ファイルディレクトリ
- `server.url`を設定しない - 静的ファイルがアプリに同梱されます

### 4-3. Androidプロジェクトに同期

静的ファイルをAndroidプロジェクトに同期します:

```cmd
npx cap sync android
```

または:

```cmd
npm run android:sync
```

これで`out-native/`の静的ファイルが`android/app/src/main/assets/public/`にコピーされます。

---

## ステップ5: Android Studioでビルド

### 5-1. Android Studioを開く

```cmd
npx cap open android
```

または:

```cmd
npm run android:open
```

または、Android Studioを手動で開いて、`suisen\android`フォルダを開きます。

### 5-2. Gradleの同期

Android Studioが自動的にGradleの同期を開始します。

**初回は5〜15分かかります。** 気長に待ちましょう。

同期中に「Download」ダイアログが表示されたら「Accept」をクリックします。

### 5-3. エミュレータの作成（実機がない場合）

1. Android Studioの上部メニュー → 「Tools」 → 「Device Manager」
2. 「Create Device」をクリック
3. 「Phone」→「Pixel 5」（または任意のデバイス）を選択 → 「Next」
4. システムイメージを選択（推奨: Android 13.0 (API 33)）
   - 初回は「Download」をクリックしてダウンロード
5. 「Next」→「Finish」

### 5-4. アプリを実行

1. Android Studioの上部にあるデバイス選択ドロップダウンからエミュレータを選択
2. 「Run」ボタン（緑の三角▶）をクリック
3. エミュレータが起動し、アプリがビルドされて起動します

**初回ビルドは10〜20分かかります。**

### 5-5. 動作確認

アプリが起動したら、以下を確認:
- ✅ ゲーム一覧が表示される
- ✅ ゲーム詳細ページが開ける
- ✅ ログインができる
- ✅ 投稿ができる

---

## ステップ6: 実機テスト

### 6-1. Android端末で開発者オプションを有効化

1. 「設定」→「デバイス情報」（または「電話について」）
2. 「ビルド番号」を**7回連続でタップ**
3. 「開発者になりました！」と表示される
4. 「設定」に戻ると「開発者向けオプション」が表示される
5. 「開発者向けオプション」を開く
6. 「USB デバッグ」を有効化

### 6-2. USB接続

1. Android端末をUSBケーブルでPCに接続
2. 端末に「USBデバッグを許可しますか？」ダイアログが表示される
3. 「常に許可する」にチェック → 「許可」

### 6-3. デバイスの確認

コマンドプロンプトで以下を実行:

```cmd
adb devices
```

以下のように表示されればOK:
```
List of devices attached
XXXXXXXXXXXXXX  device
```

「unauthorized」と表示される場合:
- 端末側で「USBデバッグを許可」していない可能性があります
- USBケーブルを抜き差しして、再度許可ダイアログを確認

### 6-4. 実機で実行

1. Android Studioのデバイス選択ドロップダウンから実機を選択
2. 「Run」ボタンをクリック
3. アプリが実機にインストールされて起動します

---

## ステップ7: リリースビルド

Google Playに公開するには、署名付きAAB（Android App Bundle）が必要です。

### 7-1. キーストアの作成

コマンドプロンプトで以下を実行:

```cmd
cd android
keytool -genkey -v -keystore gamestats-release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias gamestats
```

質問に答えます:
```
キーストアのパスワードを入力してください: ************
新規パスワードを再入力してください: ************
姓名は何ですか。: Your Name
組織単位名は何ですか。: Development
組織名は何ですか。: YourCompany
都市名または地域名は何ですか。: Tokyo
州名または地方名は何ですか。: Tokyo
この単位に該当する2文字の国番号は何ですか。: JP
CN=Your Name, OU=Development, O=YourCompany, L=Tokyo, ST=Tokyo, C=JPでよろしいですか。: はい

<gamestats>のキー・パスワードを入力してください（Enterキーを押すと、キーストア・パスワードと同じになります）:
```

**重要**:
- **パスワードは絶対に忘れないでください**（メモを取る）
- **`gamestats-release-key.jks`ファイルは絶対に失くさないでください**
  - 失くすとアプリを更新できなくなります
  - 安全な場所にバックアップを取ってください

### 7-2. キーストア情報を設定

`android\key.properties`ファイルを作成:

```properties
storePassword=YOUR_STORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=gamestats
storeFile=gamestats-release-key.jks
```

**重要**: `key.properties`はGitにコミットしないでください（`.gitignore`に追加済み）。

### 7-3. build.gradleの編集

`android\app\build.gradle`を開いて、署名設定を追加します。

**ファイルの上部に追加**（`android {`の前）:

```gradle
def keystorePropertiesFile = rootProject.file("key.properties")
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}
```

**`android {`ブロック内に追加**:

```gradle
android {
    // ...既存の設定...

    signingConfigs {
        release {
            if (keystorePropertiesFile.exists()) {
                keyAlias keystoreProperties['keyAlias']
                keyPassword keystoreProperties['keyPassword']
                storeFile file(keystoreProperties['storeFile'])
                storePassword keystoreProperties['storePassword']
            }
        }
    }

    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
```

### 7-4. バージョン番号の設定

`android\app\build.gradle`で、バージョン番号を設定:

```gradle
android {
    defaultConfig {
        // ...
        versionCode 1        // ← 整数（アップデートの度に増やす）
        versionName "1.0.0"  // ← ユーザーに表示されるバージョン
        // ...
    }
}
```

### 7-5. リリースビルドの作成

Android Studioで:

1. メニュー → 「Build」 → 「Generate Signed Bundle / APK」
2. 「Android App Bundle」を選択 → 「Next」
3. 「Key store path」で`android\gamestats-release-key.jks`を選択
4. パスワードとエイリアスを入力 → 「Next」
5. 「Build variant」で「release」を選択
6. 「Destination folder」を確認（デフォルトでOK）
7. 「Create」をクリック

ビルドが完了すると、`android\app\release\app-release.aab`が生成されます。

---

## ステップ8: Google Play公開

### 8-1. Google Play Console アカウント作成

1. https://play.google.com/console にアクセス
2. Googleアカウントでログイン
3. デベロッパーアカウントを作成（初回のみ $25 の登録料が必要）
4. 利用規約に同意

### 8-2. 新しいアプリを作成

1. 「アプリを作成」をクリック
2. アプリの詳細を入力:
   - アプリ名: GameStats
   - デフォルトの言語: 日本語
   - アプリまたはゲーム: アプリ
   - 無料または有料: 無料
3. 宣言項目にチェック
4. 「アプリを作成」

### 8-3. ストアの設定

#### アプリのカテゴリとタグ

1. サイドメニュー → 「メインのストアの掲載情報」
2. 「アプリの詳細」:
   - カテゴリ: エンターテイメント（またはゲーム）
   - タグ: 該当するものを選択

#### アプリの説明

```
簡単な説明（80文字以内）:
Steam、PlayStation、Xbox、Switchのゲーム情報を検索・共有できるアプリ

詳しい説明（4000文字以内）:
GameStatsは、Steam、PlayStation、Xbox、Nintendo Switchのゲーム情報を簡単に検索・共有できるアプリです。

【主な機能】
• ゲーム検索: Steam、PS、Xbox、Switchのゲームを横断検索
• ゲーム情報: 価格、リリース日、プレイヤー数などを確認
• コミュニティ: ゲームレビューや感想を投稿・共有
• ウィッシュリスト: 気になるゲームをお気に入り登録

【こんな人におすすめ】
• 新作ゲームの情報を素早くチェックしたい
• 他のプレイヤーのレビューを参考にしたい
• ゲームの価格やセール情報を知りたい
• 自分のゲームレビューを共有したい
```

#### スクリーンショット

最低2枚、最大8枚のスクリーンショットが必要です:
- サイズ: 16:9 または 9:16
- 解像度: 最小 320px、最大 3840px
- フォーマット: PNG または JPEG

Android Studioのエミュレータでスクリーンショットを撮影:
1. エミュレータを起動してアプリを表示
2. エミュレータの右側のツールバー → 「Screenshot」アイコン
3. 保存して、Google Playにアップロード

推奨スクリーンショット:
1. ゲーム一覧画面
2. ゲーム詳細画面
3. レビュー投稿画面
4. コミュニティ画面

#### アプリアイコン

- サイズ: 512x512 px
- フォーマット: PNG（32ビット）
- 透過背景不可

#### 機能グラフィック

- サイズ: 1024x500 px
- フォーマット: PNG または JPEG

### 8-4. アプリコンテンツ

以下の項目を入力:
- プライバシーポリシーURL
- アプリのアクセス権限（必要な権限の説明）
- 広告の有無（「はい、広告を表示します」を選択）
- コンテンツのレーティング（質問に答えてレーティングを取得）
- ターゲット層とコンテンツ
- データセーフティ

### 8-5. 内部テスト

1. サイドメニュー → 「リリース」 → 「テストトラック」 → 「内部テスト」
2. 「新しいリリースを作成」
3. 「アップロード」で`app-release.aab`を選択
4. リリース名とリリースノートを入力
5. 「保存」 → 「確認」 → 「公開」

テスター を追加:
1. 「テスター」タブ
2. メールアドレスリストを作成（自分のメールアドレスを追加）
3. テスターに送られるリンクからアプリをインストール

### 8-6. 本番公開

内部テストが成功したら:

1. サイドメニュー → 「リリース」 → 「本番」
2. 「新しいリリースを作成」
3. AABファイルをアップロード
4. リリースノートを入力
5. 「確認」 → 「本番環境に公開」

**審査には通常1〜3日（最大7日）かかります。**

---

## トラブルシューティング

### エラー: "Your project path contains non-ASCII characters" ⚠️ 最重要

**エラーメッセージ**:
```
Your project path contains non-ASCII characters. This will most likely cause the build to fail on Windows.
Please move your project to a different directory.
```

**原因**: プロジェクトパスに日本語文字（非ASCII文字）が含まれている

例えば:
- ❌ `C:\Users\birdr\OneDrive\デスクトップ\suisen` （「デスクトップ」が日本語）
- ❌ `C:\ユーザー\プロジェクト\suisen`
- ❌ `D:\開発\suisen`

**解決策1（推奨）**: プロジェクトを英語のみのパスに移動

```cmd
REM 例: Cドライブ直下に移動
cd C:\
mkdir projects
move "C:\Users\birdr\OneDrive\デスクトップ\suisen" "C:\projects\suisen"
cd C:\projects\suisen

REM Android Studioで再度プロジェクトを開く
npx cap open android
```

**解決策2（非推奨）**: 警告を無視（ビルドが失敗する可能性あり）

`android\gradle.properties`に以下を追加:
```properties
android.overridePathCheck=true
```

**注意**: 解決策2は推奨されません。Gradleビルドが不安定になる可能性があります。

---

### エラー: "incompatible Java and Gradle" (Java 21 と Gradle 8.2.1 の不互換)

**エラーメッセージ**:
```
Your build is currently configured to use incompatible Java 21.0.7 and Gradle 8.2.1.
The minimum compatible Gradle version is 8.5.
The maximum compatible Gradle JVM version is 19.
```

**原因**: Java 21を使用しているが、Gradle 8.2.1はJava 21に対応していない

**解決策1（推奨）**: Java 17にダウングレード

1. Java 17をインストール:
   - https://adoptium.net/temurin/releases/?version=17
   - Windows x64のインストーラーをダウンロード

2. 環境変数`JAVA_HOME`を変更:
   - スタートメニュー → 「環境変数を編集」で検索
   - `JAVA_HOME`を編集
   - 変更前: `C:\Program Files\Eclipse Adoptium\jdk-21.0.7.9-hotspot`
   - 変更後: `C:\Program Files\Eclipse Adoptium\jdk-17.0.9.9-hotspot`

3. コマンドプロンプトを再起動して確認:
   ```cmd
   java -version
   REM openjdk version "17.0.9" と表示されればOK
   ```

4. Android Studioを再起動してプロジェクトを再度開く

**解決策2**: Gradleを8.5以上にアップグレード

`android\gradle\wrapper\gradle-wrapper.properties`を編集:

```properties
# 変更前
distributionUrl=https\://services.gradle.org/distributions/gradle-8.2.1-all.zip

# 変更後（Gradle 8.5）
distributionUrl=https\://services.gradle.org/distributions/gradle-8.5-all.zip
```

保存後、Android Studioで「Sync Project with Gradle Files」を実行。

**推奨**: Java 17を使用するのが最も安定しています。

---

### エラー: "SDK location not found"

**解決策**: `android\local.properties`を作成:

```properties
sdk.dir=C:\\Users\\<ユーザー名>\\AppData\\Local\\Android\\Sdk
```

**注意**: パス区切りは`\\`（バックスラッシュ2つ）を使用します。

### エラー: "Gradle sync failed"

**解決策1**: キャッシュをクリア
1. Android Studioのメニュー → 「File」 → 「Invalidate Caches」
2. 「Invalidate and Restart」をクリック

**解決策2**: Gradleファイルを削除して再ビルド
```cmd
cd android
rmdir /s /q .gradle
```
その後、Android Studioで「Sync Project with Gradle Files」を実行。

### エラー: "INSTALL_FAILED_UPDATE_INCOMPATIBLE"

**原因**: 既存のアプリと署名が異なる

**解決策**: 既存アプリをアンインストール
```cmd
adb uninstall com.gamestats.app
```

### アプリが真っ白で何も表示されない

**原因1**: 静的ファイルが同期されていない

**解決策**:
```cmd
npm run build:native
npx cap sync android
```

**原因2**: `webDir`の設定が間違っている

**解決策**: `capacitor.config.ts`で`webDir: 'out-native'`を確認

**原因3**: APIサーバーに接続できない

**解決策**: `.env`の`NEXT_PUBLIC_API_URL`を確認

### エラー: "adb: command not found"

**解決策**: 環境変数`PATH`に`%ANDROID_HOME%\platform-tools`を追加（[前提条件](#環境変数の設定windows)を参照）

### ビルドが遅い

**原因**: 初回ビルドやGradleの依存関係ダウンロード

**対策**:
- 初回ビルドは気長に待つ（10〜20分）
- 2回目以降は高速化されます
- ウイルス対策ソフトがプロジェクトフォルダをスキャンしている場合、除外設定を追加

### AdMobのテスト広告が表示されない

**解決策1**: `.env`で`NEXT_PUBLIC_ADS_TEST_MODE="true"`を設定

**解決策2**: AdMobのテストデバイスを登録
1. アプリを実行してLogcatを確認
2. 「Use RequestConfiguration.Builder().setTestDeviceIds(Arrays.asList("XXXXXXXX"))」というログを探す
3. デバイスIDをメモして、AdMob設定に追加

---

## アプリの更新手順

### UI/機能の更新

1. コードを変更
2. 静的ビルドを再実行:
   ```cmd
   npm run build:native
   ```
3. Capacitorに同期:
   ```cmd
   npx cap sync android
   ```
4. バージョン番号を更新（`android\app\build.gradle`の`versionCode`と`versionName`）
5. Android Studioでリリースビルドを作成
6. Google Play Consoleにアップロード

### アプリ設定の更新（Capacitor設定など）

1. `capacitor.config.ts`を編集
2. `npx cap sync android`を実行
3. バージョン番号を更新
4. リリースビルドを作成
5. Google Play Consoleにアップロード

---

## まとめ

### 開発フロー

1. **Web版を開発**: Next.jsで通常通り開発
2. **Android/iOS版をビルド**: `npm run build:native`
3. **Capacitorに同期**: `npx cap sync android`
4. **Android Studioでテスト**: エミュレータまたは実機でテスト
5. **Google Playに公開**: リリースビルドを作成して公開

### ブランチの使い分け

- **統合ブランチ**: Web版とAndroid版の両方に対応
  - ブランチ: `claude/fix-steam-cors-errors-011CV63J4w39xKg8RTj5hsKd`
  - 使用ケース: デザイン変更時にweb/androidブランチを使い分ける場合

- **Android専用ブランチ**: Android/iOS版に特化
  - ブランチ: `claude/suisen-native-011CV63J4w39xKg8RTj5hsKd`
  - 使用ケース: Android/iOS版の開発に専念する場合

---

## 参考リンク

- [Capacitor公式ドキュメント](https://capacitorjs.com/docs)
- [Android開発者ガイド](https://developer.android.com/guide)
- [Google Play Console](https://play.google.com/console)
- [AdMob公式ドキュメント](https://developers.google.com/admob)

---

**🎉 これで、GameStatsアプリをAndroid/iOSアプリとして公開できます！**

**💡 Tips**:
- 開発中は`NEXT_PUBLIC_ADS_TEST_MODE="true"`を設定してテスト広告を表示
- 本番公開前に必ず実機でテストを実施
- プライバシーポリシーとデータセーフティの説明は必須

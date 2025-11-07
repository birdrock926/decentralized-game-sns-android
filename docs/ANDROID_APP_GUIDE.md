# GameStats Androidアプリ化ガイド（完全版）

このガイドでは、GameStatsWebアプリをAndroidアプリに変換する手順を**すべて**説明します。

## 🎯 2つのモード

GameStatsアプリのAndroid化には2つのモードがあります：

### モード1: ローカルモード（現在の設定・推奨）⭐

- **概要**: 静的ファイル（HTML/CSS/JS）をアプリに同梱し、APIのみサーバーと通信
- **通信量**: 少ない（投稿CRUD、Steam APIなどのみ）
- **メリット**:
  - **通信量が少ない**（普通のネイティブアプリと同じレベル）
  - 高速なUI（ページ遷移は即座）
  - 一部オフライン対応可能
- **デメリット**:
  - UI更新にはアプリ更新が必要（Google Play審査あり）
- **設定**: `webDir: 'out'`、`server.url` なし

### モード2: リモートモード（非推奨）

- **概要**: 毎回Oracleサーバーからページを配信（Webビューで表示）
- **通信量**: 多い（ページ表示のたびに全ページデータを取得）
- **メリット**:
  - Web更新すればアプリも自動更新（ストア審査不要）
- **デメリット**:
  - **通信量が非常に多い**
  - 速度がネットワーク次第（遅い）
  - 完全にインターネット接続が必須
- **設定**: `server.url: 'https://your-server.com'` を有効化

---

**このガイドでは、モード1（ローカルモード）を使用します。** 現在の設定は既にローカルモードになっています。

---

## 📋 目次

1. [前提条件](#前提条件)
2. [ステップ1: 環境準備](#ステップ1-環境準備)
3. [ステップ2: Capacitorセットアップ（自動）](#ステップ2-capacitorセットアップ自動)
4. [ステップ3: Webサーバー設定](#ステップ3-webサーバー設定)
5. [ステップ4: Android Studioでビルド](#ステップ4-android-studioでビルド)
6. [ステップ5: 実機テスト](#ステップ5-実機テスト)
7. [ステップ6: リリースビルド](#ステップ6-リリースビルド)
8. [ステップ7: Google Play公開](#ステップ7-google-play公開)
9. [アプリアイコンとスプラッシュ画面](#アプリアイコンとスプラッシュ画面)
10. [トラブルシューティング](#トラブルシューティング)

---

## 前提条件

### 必要なもの

1. **Node.js**: v18以上
2. **Java Development Kit (JDK)**: v17以上
3. **Android Studio**: 最新版（Hedgehog以降）
4. **デプロイ済みのWebサイト**: OCI無料枠でデプロイ済み（[OCI_FREE_TIER_SETUP.md](../OCI_FREE_TIER_SETUP.md)参照）

### インストール確認

```bash
node --version  # v18.0.0以上
java --version  # 17以上
```

### Android Studioのインストール

1. https://developer.android.com/studio にアクセス
2. Android Studioをダウンロードしてインストール
3. 初回起動時に「Standard」インストールを選択
4. Android SDK（API 33以上）をインストール

### 環境変数の設定

**Linux / macOS:**
```bash
# ~/.bashrc または ~/.zshrc に追加
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
```

**Windows:**
1. 「システムのプロパティ」→「環境変数」
2. 「ANDROID_HOME」を追加: `C:\Users\YourName\AppData\Local\Android\Sdk`
3. 「Path」に追加: `%ANDROID_HOME%\platform-tools`

---

## ステップ1: 環境準備

### 1-1. リポジトリのクローン（既に完了している場合はスキップ）

```bash
git clone <repository-url>
cd suisen
```

### 1-2. 依存関係のインストール

```bash
npm install
```

これで、Capacitor関連の依存関係（`@capacitor/android`等）がインストールされます。

---

## ステップ2: Capacitorセットアップ（自動）

自動セットアップスクリプトを実行します：

```bash
chmod +x scripts/android-setup.sh
./scripts/android-setup.sh
```

このスクリプトが自動で以下を実行します：
- ✅ Node.js / npm のバージョン確認
- ✅ Capacitor依存関係のインストール
- ✅ Androidプラットフォームの追加
- ✅ Android Studioの確認

---

## ステップ3: 静的ファイルのビルドと同期（ローカルモード）

### 3-1. Next.jsアプリをビルド

静的ファイル（HTML/CSS/JS）を生成します：

```bash
npm run build
```

これで`out/`ディレクトリに静的ファイルが生成されます。

### 3-2. capacitor.config.ts の確認

`capacitor.config.ts`が以下のようになっていることを確認：

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gamestats.app',
  appName: 'GameStats',
  webDir: 'out',  // ← 静的ファイルのディレクトリ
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

**重要**: `server.url` を設定しないことで、静的ファイルがアプリに同梱されます（ローカルモード）。

### 3-3. Androidプロジェクトに同期

静的ファイルをAndroidプロジェクトに同期します：

```bash
npm run android:sync
```

これで`out/`の静的ファイルが`android/app/src/main/assets/public/`にコピーされます。

---

### 📝 補足: リモートモードに切り替える場合

通信量は増えますが、Web更新で自動更新したい場合は以下のように設定：

```typescript
server: {
  androidScheme: 'https',
  url: 'https://yourdomain.com', // ← OCI無料枠でデプロイしたURL
},
```

**注意**: リモートモードは通信量が多いため非推奨です。

---

## ステップ4: Android Studioでビルド

### 4-1. Android Studioを開く

```bash
npm run android:open
```

または、Android Studioを手動で開いて、`suisen/android`フォルダを開きます。

### 4-2. Gradleの同期

Android Studioが自動的にGradleの同期を開始します。初回は数分かかります。

### 4-3. エミュレータまたは実機を選択

- **エミュレータ**: Android Studioの「Device Manager」でAndroidエミュレータを作成
- **実機**: USB接続して、開発者オプションを有効化（後述）

### 4-4. アプリを実行

1. Android Studioの上部にある「Run」ボタン（緑の三角）をクリック
2. デバイスを選択
3. アプリがビルドされて起動します

**初回ビルドは5〜10分かかります。**

---

## ステップ5: 実機テスト

### 5-1. Android端末で開発者オプションを有効化

1. 「設定」→「デバイス情報」→「ビルド番号」を7回タップ
2. 開発者オプションが表示されます
3. 「USB デバッグ」を有効化

### 5-2. USB接続

1. Android端末をUSBでPCに接続
2. 端末に「USBデバッグを許可しますか？」と表示されたら「許可」

### 5-3. デバイスの確認

```bash
adb devices
```

端末が表示されればOK。

### 5-4. 実機で実行

Android Studioの「Run」→デバイスリストから実機を選択→「Run」

---

## ステップ6: リリースビルド

Google Playに公開するには、署名付きAPK/AABが必要です。

### 6-1. キーストアの作成

```bash
keytool -genkey -v -keystore gamestats-release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias gamestats
```

質問に答えます：
- **パスワード**: 強力なパスワード（忘れないように！）
- **名前、組織等**: 適当に入力

**重要**: `gamestats-release-key.jks`ファイルは**絶対に失くさないでください**。失くすとアプリを更新できなくなります。

### 6-2. キーストア情報を設定

`android/key.properties`を作成：

```properties
storePassword=YOUR_STORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=gamestats
storeFile=../gamestats-release-key.jks
```

**重要**: `key.properties`は`.gitignore`に追加してGitにコミットしないでください。

### 6-3. build.gradleを編集

`android/app/build.gradle`を開いて、以下を追加：

```gradle
// ファイル上部に追加
def keystorePropertiesFile = rootProject.file("key.properties")
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}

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

### 6-4. リリースビルドの作成

Android Studioで:
1. 「Build」→「Generate Signed Bundle / APK」
2. 「Android App Bundle」を選択（推奨）
3. キーストアファイルとパスワードを入力
4. 「release」ビルドバリアントを選択
5. 「Finish」

AAB/APKファイルは`android/app/release/`に生成されます。

---

## ステップ7: Google Play公開

### 7-1. Google Play Console アカウント作成

1. https://play.google.com/console にアクセス
2. デベロッパーアカウントを作成（初回のみ $25）

### 7-2. 新しいアプリを作成

1. 「アプリを作成」をクリック
2. アプリ名、言語、種類等を入力
3. 「作成」

### 7-3. アプリ情報の入力

以下の情報を入力します：
- アプリ名
- 簡単な説明（80文字以内）
- 詳しい説明（4000文字以内）
- スクリーンショット（最低2枚、最大8枚）
  - 携帯電話: 16:9 または 9:16
  - タブレット: 16:9 または 9:16（オプション）
- アイコン（512x512 PNG）
- 機能グラフィック（1024x500 PNG）
- カテゴリ
- 連絡先メールアドレス
- プライバシーポリシーURL

### 7-4. 内部テスト

1. 「リリース」→「テストトラック」→「内部テスト」
2. 「リリースを作成」
3. AABファイルをアップロード
4. リリースノートを入力
5. 「確認」→「公開」

### 7-5. クローズドテスト / オープンテスト

内部テストが成功したら、クローズドテスト→オープンテスト→本番公開の順に進めます。

### 7-6. 本番公開

1. 「リリース」→「本番」
2. 「リリースを作成」
3. AABファイルをアップロード
4. リリースノートを入力
5. 「確認」→「本番環境に公開」

**審査には通常1〜3日かかります。**

---

## アプリアイコンとスプラッシュ画面

### アイコンの作成

1. **元画像**: 1024x1024 PNGファイルを用意
2. **変換ツール**: https://icon.kitchen/ などを使用
3. 生成されたファイルを`android/app/src/main/res/`に配置

または、Android Studioで:
1. `android/app/src/main/res/`を右クリック
2. 「New」→「Image Asset」
3. アイコン画像を選択して生成

### スプラッシュ画面

`capacitor.config.ts`で設定済み：

```typescript
SplashScreen: {
  launchShowDuration: 2000,
  backgroundColor: '#1a1a2e', // アプリのテーマカラー
  androidScaleType: 'CENTER_CROP',
  showSpinner: false,
},
```

カスタム画像を使う場合:
1. `android/app/src/main/res/drawable/`に`splash.png`を配置
2. 推奨サイズ: 2732x2732 PNG

---

## アプリの更新手順

Webサイトを更新すれば、アプリも自動的に更新されます（Webビューモードの場合）。

### アプリ自体を更新する場合

1. `capacitor.config.ts`や設定を変更
2. `npm run android:sync`を実行
3. Android Studioでビルド
4. バージョン番号を更新（`android/app/build.gradle`の`versionCode`と`versionName`）
5. 署名付きAABを生成
6. Google Play Consoleにアップロード

---

## トラブルシューティング

### エラー: "SDK location not found"

**解決策**: Android SDKパスを設定

`android/local.properties`を作成：
```properties
sdk.dir=/Users/yourname/Library/Android/sdk
```

### エラー: "Gradle sync failed"

**解決策**:
1. Android Studioで「File」→「Invalidate Caches」→「Invalidate and Restart」
2. `android/.gradle`フォルダを削除して再ビルド

### エラー: "INSTALL_FAILED_UPDATE_INCOMPATIBLE"

**解決策**:
既存のアプリをアンインストールしてから再インストール

```bash
adb uninstall com.gamestats.app
```

### アプリが真っ白

**原因**: `server.url`が正しく設定されていない

**解決策**:
1. `capacitor.config.ts`の`server.url`を確認
2. `npm run android:sync`を実行
3. Android Studioで「Clean Project」→「Rebuild Project」

### CORS エラー

**原因**: WebサーバーのCORS設定

**解決策**:
サーバー側（OCI）で、Androidアプリからのリクエストを許可：

Next.jsの`next.config.js`:
```javascript
async headers() {
  return [
    {
      source: '/api/:path*',
      headers: [
        { key: 'Access-Control-Allow-Origin', value: 'capacitor://localhost' },
        { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,DELETE,OPTIONS' },
      ],
    },
  ];
},
```

---

## まとめ

### 開発フロー

1. **Webアプリを開発**: Next.jsで通常通り開発
2. **OCI無料枠にデプロイ**: WebサイトをOCIにデプロイ
3. **Androidアプリ作成**: Capacitorでラップ
4. **Google Playに公開**: リリースビルドを公開

### メンテナンス

- **Webの更新**: OCI上のWebサイトを更新するだけでアプリも更新
- **アプリの更新**: 設定変更やネイティブ機能追加時のみGoogle Playに再アップロード

---

## 参考リンク

- [Capacitor公式ドキュメント](https://capacitorjs.com/docs)
- [Android開発者ガイド](https://developer.android.com/guide)
- [Google Play Console](https://play.google.com/console)
- [OCI無料枠デプロイガイド](../OCI_FREE_TIER_SETUP.md)

---

**🎉 これで、GameStatsアプリをAndroidアプリとして公開できます！**

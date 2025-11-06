# Androidアプリ化ガイド

このドキュメントでは、GameStatsソーシャルアプリをAndroidアプリに変換する手順を説明します。

## 目次

1. [前提条件](#前提条件)
2. [Capacitorのセットアップ](#capacitorのセットアップ)
3. [Next.jsアプリの静的エクスポート設定](#nextjsアプリの静的エクスポート設定)
4. [Androidプロジェクトの作成](#androidプロジェクトの作成)
5. [プラグインの追加](#プラグインの追加)
6. [認証の実装](#認証の実装)
7. [広告の統合](#広告の統合)
8. [ビルドと署名](#ビルドと署名)
9. [Google Playへの公開](#google-playへの公開)
10. [アプリの更新手順](#アプリの更新手順)
11. [トラブルシューティング](#トラブルシューティング)

---

## 前提条件

### 必要なソフトウェア

1. **Node.js**: v18以上
2. **Java Development Kit (JDK)**: v17以上
3. **Android Studio**: 最新版
4. **Gradle**: Android Studioに付属

### インストール確認

```bash
node --version  # v18.0.0以上
java --version  # 17以上
```

### Android Studioのセットアップ

1. [Android Studio](https://developer.android.com/studio)をダウンロードしてインストール
2. Android SDKをインストール（Android 13 (API 33)以上推奨）
3. 環境変数を設定:

```bash
# ~/.bashrc または ~/.zshrc に追加
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

---

## Capacitorのセットアップ

### 1. Capacitorのインストール

```bash
npm install @capacitor/core @capacitor/cli
npm install @capacitor/android
```

### 2. Capacitorの初期化

```bash
npx cap init
```

プロンプトに従って入力:
- **App name**: GameStats
- **App ID**: com.gamestats.app (逆DNS形式)
- **Web directory**: out (Next.jsの静的エクスポート先)

### 3. capacitor.config.ts の作成

プロジェクトルートに作成:

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gamestats.app',
  appName: 'GameStats',
  webDir: 'out',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
    // 開発時のみ使用
    // url: 'http://10.0.2.2:3000',
    // cleartext: true,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#000000',
      showSpinner: false,
    },
  },
};

export default config;
```

---

## Next.jsアプリの静的エクスポート設定

### 1. next.config.js の更新

既存の設定に追加:

```javascript
const nextConfig = {
  // 既存の設定...

  // Capacitor用の静的エクスポート設定
  output: process.env.CAPACITOR_BUILD === 'true' ? 'export' : undefined,
  distDir: process.env.CAPACITOR_BUILD === 'true' ? 'out' : '.next',
  images: {
    unoptimized: process.env.CAPACITOR_BUILD === 'true',
  },

  // trailingSlashを追加（Capacitor対応）
  trailingSlash: true,
}
```

### 2. ビルドスクリプトの追加

`package.json` に追加:

```json
{
  "scripts": {
    "build:capacitor": "CAPACITOR_BUILD=true next build",
    "sync:android": "npx cap sync android",
    "open:android": "npx cap open android",
    "build:android": "npm run build:capacitor && npm run sync:android"
  }
}
```

### 3. 静的エクスポート用の調整

API RoutesはCapacitorでは使用できないため、サーバーAPIは本番URLを使用:

`.env.production`:
```bash
NEXT_PUBLIC_API_URL=https://your-production-domain.com
NEXT_PUBLIC_APP_URL=https://your-production-domain.com
```

---

## Androidプロジェクトの作成

### 1. Androidプラットフォームの追加

```bash
npx cap add android
```

### 2. Next.jsアプリのビルドと同期

```bash
npm run build:android
```

### 3. Android Studioでプロジェクトを開く

```bash
npm run open:android
```

### 4. AndroidManifest.xml の設定

`android/app/src/main/AndroidManifest.xml` を編集:

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.gamestats.app">

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/AppTheme"
        android:usesCleartextTraffic="false">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode"
            android:label="@string/app_name"
            android:launchMode="singleTask"
            android:theme="@style/AppTheme.NoActionBarLaunch"
            android:windowSoftInputMode="adjustResize">

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>

            <!-- OAuth Callback用のDeep Link -->
            <intent-filter android:autoVerify="true">
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="com.gamestats.app" />
            </intent-filter>

        </activity>

        <!-- Provider for file access -->
        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>

    </application>

    <!-- Permissions -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE"
        android:maxSdkVersion="32" />

</manifest>
```

### 5. build.gradle の設定

`android/app/build.gradle`:

```gradle
android {
    namespace "com.gamestats.app"
    compileSdkVersion 34

    defaultConfig {
        applicationId "com.gamestats.app"
        minSdkVersion 24
        targetSdkVersion 34
        versionCode 1
        versionName "1.0.0"
        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}

dependencies {
    implementation 'androidx.core:core-ktx:1.12.0'
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'com.google.android.material:material:1.11.0'
}
```

---

## プラグインの追加

### 1. 必須プラグイン

```bash
# ブラウザプラグイン（OAuth用）
npm install @capacitor/browser

# ネットワークプラグイン（オフライン検知）
npm install @capacitor/network

# ストレージプラグイン（トークン保存）
npm install @capacitor/preferences

# カメラプラグイン（画像アップロード）
npm install @capacitor/camera

# ファイルシステムプラグイン
npm install @capacitor/filesystem

# スプラッシュスクリーンプラグイン
npm install @capacitor/splash-screen

# ステータスバープラグイン
npm install @capacitor/status-bar
```

### 2. プラグインの同期

```bash
npx cap sync android
```

### 3. Capacitorプラグインのラッパー作成

`lib/capacitor-utils.ts`:

```typescript
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { Browser } from '@capacitor/browser';

export const isNativePlatform = () => {
  return Capacitor.isNativePlatform();
};

export const getPlatform = () => {
  return Capacitor.getPlatform();
};

// トークン保存
export const saveToken = async (token: string) => {
  if (isNativePlatform()) {
    await Preferences.set({ key: 'auth_token', value: token });
  } else {
    localStorage.setItem('auth_token', token);
  }
};

// トークン取得
export const getToken = async (): Promise<string | null> => {
  if (isNativePlatform()) {
    const { value } = await Preferences.get({ key: 'auth_token' });
    return value;
  } else {
    return localStorage.getItem('auth_token');
  }
};

// トークン削除
export const removeToken = async () => {
  if (isNativePlatform()) {
    await Preferences.remove({ key: 'auth_token' });
  } else {
    localStorage.removeItem('auth_token');
  }
};

// OAuth認証を開く
export const openOAuth = async (url: string) => {
  if (isNativePlatform()) {
    await Browser.open({ url });
  } else {
    window.open(url, '_blank');
  }
};
```

---

## 認証の実装

### 1. モバイル用認証フロー

`app/auth/mobile-callback/page.tsx`:

```typescript
'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { saveToken } from '@/lib/capacitor-utils';

export default function MobileCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');

    if (token) {
      // トークンを保存
      saveToken(token).then(() => {
        // ホームにリダイレクト
        router.push('/');
      });
    } else {
      // エラー処理
      router.push('/auth/signin?error=NoToken');
    }
  }, [searchParams, router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">認証中...</h1>
        <p>しばらくお待ちください</p>
      </div>
    </div>
  );
}
```

### 2. OAuth認証の修正

`components/auth/SignInButton.tsx`:

```typescript
import { openOAuth, isNativePlatform } from '@/lib/capacitor-utils';

export function SignInButton() {
  const handleGoogleSignIn = async () => {
    if (isNativePlatform()) {
      // モバイルアプリの場合
      const callbackUrl = 'com.gamestats.app://auth/callback';
      const authUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/signin/google?callbackUrl=${encodeURIComponent(callbackUrl)}`;
      await openOAuth(authUrl);
    } else {
      // Webの場合
      signIn('google');
    }
  };

  return (
    <button onClick={handleGoogleSignIn}>
      Googleでログイン
    </button>
  );
}
```

---

## 広告の統合

### 1. AdMobプラグインのインストール

```bash
npm install @capacitor-community/admob
npx cap sync
```

### 2. AdMobの初期化

`lib/admob.ts`:

```typescript
import { AdMob, BannerAdOptions, BannerAdSize, BannerAdPosition } from '@capacitor-community/admob';
import { isNativePlatform } from './capacitor-utils';

export const initAdMob = async () => {
  if (!isNativePlatform()) return;

  await AdMob.initialize({
    requestTrackingAuthorization: true,
    testingDevices: ['YOUR_TEST_DEVICE_ID'],
    initializeForTesting: process.env.NODE_ENV === 'development',
  });
};

export const showBannerAd = async () => {
  if (!isNativePlatform()) return;

  const options: BannerAdOptions = {
    adId: process.env.NEXT_PUBLIC_ADMOB_BANNER_ID!,
    adSize: BannerAdSize.ADAPTIVE_BANNER,
    position: BannerAdPosition.BOTTOM_CENTER,
    margin: 0,
  };

  await AdMob.showBanner(options);
};

export const hideBannerAd = async () => {
  if (!isNativePlatform()) return;
  await AdMob.hideBanner();
};
```

### 3. AndroidManifest.xmlに追加

```xml
<meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="ca-app-pub-XXXXX~YYYYY"/>
```

---

## ビルドと署名

### 1. キーストアの作成

```bash
keytool -genkey -v -keystore gamestats-release-key.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias gamestats-key
```

### 2. gradle.properties に署名情報を追加

`android/gradle.properties`:

```properties
GAMESTATS_RELEASE_STORE_FILE=../gamestats-release-key.jks
GAMESTATS_RELEASE_KEY_ALIAS=gamestats-key
GAMESTATS_RELEASE_STORE_PASSWORD=your_store_password
GAMESTATS_RELEASE_KEY_PASSWORD=your_key_password
```

**注意**: このファイルは`.gitignore`に追加してください！

### 3. build.gradleに署名設定を追加

`android/app/build.gradle`:

```gradle
android {
    signingConfigs {
        release {
            storeFile file(GAMESTATS_RELEASE_STORE_FILE)
            storePassword GAMESTATS_RELEASE_STORE_PASSWORD
            keyAlias GAMESTATS_RELEASE_KEY_ALIAS
            keyPassword GAMESTATS_RELEASE_KEY_PASSWORD
        }
    }

    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
```

### 4. リリースビルドの作成

```bash
cd android
./gradlew assembleRelease
```

APKは `android/app/build/outputs/apk/release/app-release.apk` に生成されます。

### 5. AAB（App Bundle）の作成

Google Play推奨形式:

```bash
cd android
./gradlew bundleRelease
```

AABは `android/app/build/outputs/bundle/release/app-release.aab` に生成されます。

---

## Google Playへの公開

### 1. Google Play Consoleへの登録

1. [Google Play Console](https://play.google.com/console)にアクセス
2. 新しいアプリを作成
3. アプリ情報を入力

### 2. ストアリスティングの作成

必要な情報:
- アプリ名: GameStats
- 簡単な説明: ゲームレビュー共有SNSアプリ
- 詳細な説明: 機能の詳細説明
- スクリーンショット: 最低2枚（推奨8枚）
- アイコン: 512x512px
- フィーチャーグラフィック: 1024x500px

### 3. コンテンツレーティング

年齢制限やコンテンツの種類を設定します。

### 4. 価格と配布

- 無料アプリ
- 配布国を選択

### 5. AABのアップロード

1. 「リリース」→「製品版」
2. 「新しいリリースを作成」
3. AABファイルをアップロード
4. リリースノートを記入
5. 確認して公開

### 6. 審査

- 初回審査: 通常1-7日
- 承認されるとGoogle Playで公開

---

## アイコンとスプラッシュスクリーンの設定

### 1. アイコンの準備

必要なサイズ:
- 1024x1024px (Google Play用)
- その他のサイズはツールで自動生成

### 2. Capacitor Assets Generatorの使用

```bash
npm install -g @capacitor/assets
```

プロジェクトルートに配置:
- `resources/icon.png` (1024x1024px)
- `resources/splash.png` (2732x2732px)

```bash
npx capacitor-assets generate
```

自動的にすべての必要なサイズが生成されます。

---

## トラブルシューティング

### エラー: "Cleartext HTTP traffic not permitted"

**原因**: Android 9以降はHTTPが制限されています

**解決策**: `AndroidManifest.xml`に追加:
```xml
<application
    android:usesCleartextTraffic="true">
```

または、本番環境でHTTPSのみを使用。

### エラー: "Failed to load resource"

**原因**: Next.jsの相対パスがCapacitorで解決できない

**解決策**:
1. `next.config.js`で`basePath`を設定しない
2. 画像は絶対URLを使用

### エラー: "OAuth redirect failed"

**原因**: Deep Linkが正しく設定されていない

**解決策**:
1. `AndroidManifest.xml`のintent-filterを確認
2. サーバー側のコールバックURLにモバイルスキームを追加

### ビルドエラー

```bash
# Gradleキャッシュをクリア
cd android
./gradlew clean

# 依存関係を更新
./gradlew --refresh-dependencies
```

### 開発中のデバッグ

```bash
# ログを確認
npx cap run android -l

# Chrome DevToolsでデバッグ
chrome://inspect
```

---

## 開発ワークフロー

### 日常的な開発

```bash
# 1. Next.jsアプリを開発
npm run dev

# 2. 変更をCapacitorに反映
npm run build:android

# 3. Android Studioでテスト
npm run open:android
```

### 本番ビルド

```bash
# 1. 環境変数を本番用に設定
# .env.production を確認

# 2. ビルド
npm run build:capacitor

# 3. Capacitorに同期
npx cap sync android

# 4. リリースビルド
cd android && ./gradlew bundleRelease
```

---

## アプリの更新手順

アプリを公開した後、定期的にアップデートをリリースする必要があります。ここでは、アプリ更新の完全なワークフローを説明します。

### 1. バージョン番号の更新

#### バージョン管理の基本

Androidアプリには2つのバージョン番号があります:

- **versionCode**: 整数値。Googleがアプリのバージョンを判断するために使用（必ず増加させる）
- **versionName**: 文字列。ユーザーに表示されるバージョン番号（例: "1.2.3"）

#### セマンティックバージョニング

versionNameは以下の形式を推奨:

```
MAJOR.MINOR.PATCH

例:
1.0.0 - 初回リリース
1.0.1 - バグフィックス（PATCH）
1.1.0 - 新機能追加（MINOR）
2.0.0 - 大規模変更（MAJOR）
```

#### build.gradleの更新

`android/app/build.gradle` を編集:

```gradle
android {
    defaultConfig {
        applicationId "com.gamestats.app"
        minSdkVersion 24
        targetSdkVersion 34
        versionCode 2         // 1から2に増加（必須）
        versionName "1.0.1"   // "1.0.0"から"1.0.1"に更新
    }
}
```

**重要**:
- `versionCode`は前回より大きい値でなければならない（通常は+1）
- `versionName`は任意だが、ユーザーに分かりやすい値にする

#### package.jsonの更新（オプション）

アプリのバージョンと同期させる:

```json
{
  "version": "1.0.1"
}
```

### 2. 変更内容の記録

#### CHANGELOGの作成

`CHANGELOG.md` を作成・更新:

```markdown
# Changelog

## [1.0.1] - 2024-01-15

### 追加
- 新しいゲーム検索機能
- プロフィールページのカスタマイズオプション

### 修正
- ログイン時のクラッシュを修正
- 画像アップロードのエラーハンドリング改善

### 変更
- UI/UXの微調整
- パフォーマンスの最適化

### 削除
- 使用されていない旧機能を削除

## [1.0.0] - 2024-01-01
- 初回リリース
```

#### リリースノートの準備

Google Play用のリリースノート（500文字以内）:

```
v1.0.1の新機能:

✨ 新機能
• 高度なゲーム検索機能を追加
• プロフィールのカスタマイズが可能に

🐛 バグ修正
• ログイン時のクラッシュを修正
• 画像アップロードの安定性を改善

⚡ パフォーマンス
• アプリの起動速度を30%向上
• スムーズなスクロールを実現
```

### 3. コードの更新とテスト

#### ソースコードの変更

```bash
# 1. ブランチを作成
git checkout -b release/1.0.1

# 2. 必要な変更を実施
# - バグ修正
# - 新機能追加
# - パフォーマンス改善

# 3. ローカルでテスト
npm run dev

# 4. Capacitorビルドでテスト
npm run build:android
npm run open:android
```

#### テストチェックリスト

- [ ] 新機能が正常に動作する
- [ ] バグ修正が効果を発揮している
- [ ] 既存機能が正常に動作する（リグレッションテスト）
- [ ] 異なる画面サイズでテスト
- [ ] オフライン動作のテスト
- [ ] パフォーマンステスト
- [ ] 認証フローのテスト
- [ ] 広告が正しく表示される

### 4. リリースビルドの作成

#### ステップ1: Next.jsのビルド

```bash
# 本番用環境変数を確認
cat .env.production

# ビルド
npm run build:capacitor
```

#### ステップ2: Capacitorの同期

```bash
npx cap sync android
```

#### ステップ3: AABの生成

```bash
cd android
./gradlew bundleRelease
```

#### ステップ4: ビルドの確認

```bash
# AABファイルの場所を確認
ls -lh app/build/outputs/bundle/release/app-release.aab

# サイズを確認（大きすぎる場合は最適化が必要）
# 推奨: 150MB以下
```

#### ビルドサイズの最適化（必要な場合）

`android/app/build.gradle` に追加:

```gradle
android {
    buildTypes {
        release {
            // コード難読化
            minifyEnabled true
            // リソース最適化
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }

    // APKを分割（オプション）
    splits {
        abi {
            enable true
            reset()
            include 'armeabi-v7a', 'arm64-v8a', 'x86', 'x86_64'
            universalApk false
        }
    }
}
```

### 5. Google Play Consoleへのアップロード

#### ステップ1: Google Play Consoleにログイン

[Google Play Console](https://play.google.com/console) にアクセス

#### ステップ2: リリースを作成

1. **アプリを選択**
2. **「リリース」→「製品版」** (または「内部テスト」「クローズドテスト」)
3. **「新しいリリースを作成」**

#### ステップ3: AABをアップロード

1. **「App Bundle」セクションでAABをアップロード**
2. アップロード完了を待つ（数分かかる場合あり）

#### ステップ4: リリースノートを入力

各言語のリリースノートを入力:

```
日本語:
v1.0.1の新機能:
✨ 高度なゲーム検索機能
🐛 ログイン時のクラッシュ修正
⚡ パフォーマンス改善

英語:
What's new in v1.0.1:
✨ Advanced game search
🐛 Fixed login crash
⚡ Performance improvements
```

#### ステップ5: リリースの確認と送信

1. **「リリースを確認」**
2. **警告やエラーがないか確認**
3. **「ロールアウトを開始」**

### 6. 段階的ロールアウト（推奨）

#### 段階的リリースのメリット

- バグの影響を最小限に抑える
- ユーザーフィードバックを早期に収集
- 問題があれば即座に停止可能

#### ロールアウトの段階

```
1日目:  10%のユーザー
2日目:  20%のユーザー
3日目:  50%のユーザー
5日目:  100%のユーザー
```

#### Google Play Consoleでの設定

1. **リリース画面で「段階的ロールアウト」を選択**
2. **初期割合を設定（例: 10%）**
3. **問題がなければ徐々に増やす**

### 7. モニタリングとフィードバック

#### 重要な指標を監視

Google Play Consoleで以下を確認:

- **クラッシュ率**: 0.5%未満が理想
- **ANR率** (Application Not Responding): 0.3%未満が理想
- **ユーザー評価**: 平均4.0以上を維持
- **インストール数とアンインストール数**

#### クラッシュレポートの確認

```
Google Play Console
→ 品質
→ Android Vitals
→ クラッシュとANR
```

#### ユーザーレビューへの対応

- ネガティブレビューには48時間以内に返信
- バグ報告は次回アップデートで修正予定であることを伝える
- ポジティブレビューにも感謝の返信

### 8. ホットフィックス（緊急修正）

#### 緊急性の判断

以下の場合は即座にホットフィックスを実施:

- クラッシュ率が5%を超える
- セキュリティの脆弱性が発見された
- 主要機能が使えない
- データ損失のリスクがある

#### ホットフィックスの手順

```bash
# 1. 緊急修正ブランチを作成
git checkout -b hotfix/1.0.2

# 2. バグを修正
# コードの修正...

# 3. バージョンを更新（PATCHを上げる）
# versionCode: 3
# versionName: "1.0.2"

# 4. 即座にテスト
npm run build:android

# 5. リリースビルド
cd android && ./gradlew bundleRelease

# 6. Google Playに緊急リリース
# ロールアウト: 100%ですぐに配信

# 7. マージバック
git checkout main
git merge hotfix/1.0.2
```

### 9. アップデート通知（オプション）

#### アプリ内通知の実装

`lib/app-update-checker.ts`:

```typescript
export async function checkForUpdate() {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/version`);
    const { latestVersion } = await response.json();
    const currentVersion = '1.0.1'; // package.jsonから取得

    if (isNewerVersion(latestVersion, currentVersion)) {
      return {
        updateAvailable: true,
        latestVersion,
        updateUrl: 'https://play.google.com/store/apps/details?id=com.gamestats.app'
      };
    }
    return { updateAvailable: false };
  } catch (error) {
    console.error('Failed to check for updates:', error);
    return { updateAvailable: false };
  }
}

function isNewerVersion(latest: string, current: string): boolean {
  const latestParts = latest.split('.').map(Number);
  const currentParts = current.split('.').map(Number);

  for (let i = 0; i < 3; i++) {
    if (latestParts[i] > currentParts[i]) return true;
    if (latestParts[i] < currentParts[i]) return false;
  }
  return false;
}
```

### 10. リリースチェックリスト

更新前に必ず確認:

#### コード
- [ ] versionCodeを増やした
- [ ] versionNameを更新した
- [ ] CHANGELOGを更新した
- [ ] テストを全て実施した
- [ ] リグレッションテストを実施した

#### ビルド
- [ ] リリースビルドが成功した
- [ ] AABサイズが適切（150MB以下）
- [ ] ProGuardが正しく動作している
- [ ] 署名が正しく行われている

#### Google Play
- [ ] リリースノートを各言語で準備した
- [ ] スクリーンショットを更新した（必要な場合）
- [ ] ストアリスティングを確認した
- [ ] 段階的ロールアウトを設定した

#### モニタリング
- [ ] クラッシュ監視の準備ができている
- [ ] ユーザーフィードバックを確認できる
- [ ] ロールバックプランがある

### 11. ロールバック手順

問題が発生した場合の対応:

#### Google Play Consoleでのロールバック

1. **「リリース」→「製品版」**
2. **「リリースを停止」**
3. **前のバージョンに戻す**

#### 完全なロールバック

```bash
# 1. 前のリリースタグをチェックアウト
git checkout v1.0.0

# 2. ホットフィックスブランチを作成
git checkout -b hotfix/rollback-1.0.0

# 3. versionCodeだけ増やす（versionNameは戻す）
# versionCode: 4 (前のバージョンより大きくする必要がある)
# versionName: "1.0.0"

# 4. リリース
cd android && ./gradlew bundleRelease

# 5. Google Playにアップロード
```

### 12. ベストプラクティス

#### リリース頻度

- **推奨**: 2-4週間ごと
- **最小**: 重大なバグがない限り、1週間に1回以上は避ける
- **ホットフィックス**: 24時間以内

#### バージョン番号の管理

```
1.0.0 → 1.0.1  バグフィックス
1.0.1 → 1.1.0  新機能追加
1.1.0 → 2.0.0  大規模変更・破壊的変更
```

#### テストの自動化

```bash
# package.jsonに追加
{
  "scripts": {
    "test": "jest",
    "test:e2e": "cypress run",
    "lint": "eslint .",
    "pre-release": "npm run lint && npm test && npm run test:e2e"
  }
}
```

#### 自動化ツール

- **Fastlane**: ビルドとデプロイの自動化
- **GitHub Actions**: CI/CD パイプライン
- **Bitrise**: モバイルCI/CD

#### Fastlaneの例（上級者向け）

`fastlane/Fastfile`:

```ruby
platform :android do
  desc "Deploy to Google Play"
  lane :deploy do
    gradle(task: "bundleRelease")
    upload_to_play_store(
      track: 'production',
      rollout: '0.1'  # 10%から開始
    )
  end
end
```

### 13. 更新スケジュールの例

#### 定期アップデートサイクル

```
Week 1-2: 開発とテスト
- 新機能の実装
- バグ修正
- 内部テスト

Week 3: ベータテスト
- クローズドテストトラックに配信
- テスターからフィードバック収集
- 最終調整

Week 4: リリース
- 製品版にリリース
- 段階的ロールアウト（10% → 50% → 100%）
- モニタリング
```

---

## 次のステップ

1. ✅ Capacitorをセットアップ
2. ✅ Androidプロジェクトを作成
3. ✅ 認証フローを実装
4. ✅ 広告を統合
5. ✅ リリースビルドを作成
6. ⬜ Google Playで公開
7. ⬜ ユーザーフィードバックを収集
8. ⬜ アップデートをリリース

---

## 参考リンク

- [Capacitor公式ドキュメント](https://capacitorjs.com/docs)
- [Android開発者ガイド](https://developer.android.com/guide)
- [Google Play Console](https://play.google.com/console)
- [Next.js Static Export](https://nextjs.org/docs/app/building-your-application/deploying/static-exports)
- [AdMob Capacitor Plugin](https://github.com/capacitor-community/admob)

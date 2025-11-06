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
10. [トラブルシューティング](#トラブルシューティング)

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

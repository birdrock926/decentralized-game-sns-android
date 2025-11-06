# Unity Ads + AdMob メディエーション統合ガイド

## 概要

このドキュメントでは、GameStatsアプリにUnity AdsとAdMobのメディエーションを統合する方法を説明します。

## 📋 目次

1. [広告戦略](#広告戦略)
2. [必要なアカウント](#必要なアカウント)
3. [パッケージインストール](#パッケージインストール)
4. [メディエーション設定](#メディエーション設定)
5. [広告実装](#広告実装)
6. [収益最適化](#収益最適化)

---

## 広告戦略

### 広告タイプと配置

#### 1. ネイティブ広告（投稿間）
**目的**: ユーザー体験を損なわずに収益化

**配置場所**:
- 投稿フィード（3投稿ごとに1広告）
- ゲーム詳細ページ（レビュー間）
- 検索結果（5件ごとに1広告）

**効果**:
- CTR: 1-3%
- eCPM: $0.50-$2.00
- ユーザー離脱率への影響: 最小

#### 2. リワード広告（報酬型）
**目的**: 高いeCPMで収益最大化、ユーザーに価値提供

**配置場所**:
- 投稿作成後（「投稿をプロモート」）
- いいね/フォロー制限時（「もっと見る」）
- プレミアム機能解放（「広告を見て解放」）

**効果**:
- 完了率: 70-90%
- eCPM: $10-$40
- ユーザーエンゲージメント: 向上

#### 3. バナー広告（オプション）
**配置場所**:
- 画面下部（ホームページのみ）

**効果**:
- CTR: 0.5-1.5%
- eCPM: $0.20-$0.80
- 注意: ユーザー体験に影響大

---

## 必要なアカウント

### 1. Google AdMob
**登録**: https://admob.google.com/

1. Google AdMobアカウント作成
2. アプリ登録
   - プラットフォーム: Android / iOS
   - アプリ名: GameStats
   - ストアURL: （リリース後）
3. 広告ユニット作成
   ```
   ネイティブ広告: ca-app-pub-XXXXX/YYYYYYY1
   リワード広告: ca-app-pub-XXXXX/YYYYYYY2
   バナー広告: ca-app-pub-XXXXX/YYYYYYY3
   ```

### 2. Unity Ads
**登録**: https://dashboard.unity3d.com/

1. Unity Dashboardアカウント作成
2. プロジェクト作成
   - プロジェクト名: GameStats
   - プラットフォーム: Android / iOS
3. Monetizationを有効化
4. ゲームID取得
   ```
   Android: 1234567
   iOS: 7654321
   ```

---

## パッケージインストール

### Web版（Next.js）の広告統合

Web版では直接Unity AdsやAdMobのSDKは使用できません。代わりに以下を使用：

#### Google AdSense（Web広告）
```bash
npm install next-google-adsense
```

#### 環境変数設定
`.env.local`:
```env
# Google AdSense
NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXX

# Test Mode (開発環境)
NEXT_PUBLIC_ADS_TEST_MODE=true
```

### Android版（React Native / Capacitor）

#### 1. Capacitor AdMobプラグイン
```bash
npm install @capacitor-community/admob
npx cap sync
```

#### 2. 設定ファイル
`android/app/src/main/AndroidManifest.xml`:
```xml
<manifest>
  <application>
    <meta-data
      android:name="com.google.android.gms.ads.APPLICATION_ID"
      android:value="ca-app-pub-XXXXX~YYYYY"/>
  </application>
</manifest>
```

#### 3. Unity Adsメディエーションアダプター
```bash
# Gradleで追加
```

`android/app/build.gradle`:
```gradle
dependencies {
  implementation 'com.google.android.gms:play-services-ads:22.6.0'
  implementation 'com.unity3d.ads:unity-ads:4.9.2'
  implementation 'com.google.ads.mediation:unity:4.9.2.0'
}
```

---

## メディエーション設定

### AdMobでUnity Adsメディエーション設定

1. **AdMob管理画面** → **メディエーション**
2. **メディエーショングループ作成**
   - 名前: Unity Ads - Rewarded
   - フォーマット: リワード広告
   - ターゲット: すべてのユーザー

3. **広告ソース追加**
   - Unity Ads選択
   - Game ID入力: `1234567` (Android)
   - Placement ID: `rewardedVideo`

4. **ウォーターフォール設定**
   ```
   Priority 1: AdMob (eCPM $15)
   Priority 2: Unity Ads (eCPM $12)
   Priority 3: AdMob Network (eCPM $8)
   ```

5. **eCPMフロア設定**
   - Unity Ads: $10.00
   - 自動最適化: ON

---

## 広告実装

### Web版実装

#### 1. AdSense Providerセットアップ

`app/providers.tsx`:
```typescript
import { GoogleAdSenseProvider } from 'next-google-adsense';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <GoogleAdSenseProvider publisherId={process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID!}>
      <QueryClientProvider client={queryClient}>
        <SessionProvider>
          {children}
        </SessionProvider>
      </QueryClientProvider>
    </GoogleAdSenseProvider>
  );
}
```

#### 2. ネイティブ広告コンポーネント

`components/ads/NativeAd.tsx`:
```typescript
'use client';

import { useEffect, useRef } from 'react';

interface NativeAdProps {
  slotId: string;
  className?: string;
}

export default function NativeAd({ slotId, className }: NativeAdProps) {
  const adRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Load AdSense script
    const loadAd = () => {
      try {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      } catch (error) {
        console.error('Ad load error:', error);
      }
    };

    // Wait for script to load
    if (document.querySelector('script[src*="adsbygoogle"]')) {
      loadAd();
    } else {
      const script = document.createElement('script');
      script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.onload = loadAd;
      document.head.appendChild(script);
    }
  }, []);

  // Test mode
  if (process.env.NEXT_PUBLIC_ADS_TEST_MODE === 'true') {
    return (
      <div className={`bg-gray-800/50 border border-gray-700 rounded-lg p-4 ${className}`}>
        <div className="text-xs text-gray-500 mb-2">広告（テストモード）</div>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gray-700 rounded"></div>
          <div className="flex-1">
            <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-700 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={adRef} className={className}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}
        data-ad-slot={slotId}
        data-ad-format="fluid"
        data-ad-layout-key="-fb+5w+4e-db+86"
      ></ins>
    </div>
  );
}
```

#### 3. リワード広告コンポーネント

`components/ads/RewardedAd.tsx`:
```typescript
'use client';

import { useState } from 'react';
import { Gift } from 'lucide-react';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

interface RewardedAdProps {
  onReward: () => void;
  rewardMessage?: string;
}

export default function RewardedAd({
  onReward,
  rewardMessage = 'プレミアム機能を解放'
}: RewardedAdProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const showAd = async () => {
    setIsLoading(true);

    // Simulate ad loading
    await new Promise(resolve => setTimeout(resolve, 1500));

    // In production, this would show the actual ad
    // For web, redirect to ad or show interstitial

    setIsLoading(false);
    setIsModalOpen(true);
  };

  const handleWatchAd = async () => {
    // Simulate watching ad (5 seconds)
    await new Promise(resolve => setTimeout(resolve, 5000));

    setIsModalOpen(false);
    onReward();
  };

  return (
    <>
      <Button
        variant="primary"
        onClick={showAd}
        isLoading={isLoading}
        leftIcon={<Gift size={18} />}
      >
        広告を見て{rewardMessage}
      </Button>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="広告を視聴"
        size="md"
      >
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-primary-500/20 rounded-full flex items-center justify-center">
            <Gift size={32} className="text-primary-500" />
          </div>
          <p className="text-gray-300 mb-6">
            広告を最後まで視聴すると報酬を獲得できます
          </p>
          <div className="bg-dark-700 rounded-lg p-8 mb-6">
            <div className="text-xs text-gray-500 mb-4">広告プレースホルダー</div>
            <div className="text-gray-400">広告がここに表示されます</div>
          </div>
          <Button
            variant="primary"
            onClick={handleWatchAd}
            className="w-full"
          >
            広告を視聴する（5秒）
          </Button>
        </div>
      </Modal>
    </>
  );
}
```

### Android版実装

#### 1. AdMob初期化

`android/app/src/main/java/com/gamestats/MainActivity.java`:
```java
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.initialization.InitializationStatus;
import com.google.android.gms.ads.initialization.OnInitializationCompleteListener;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);

    // Initialize AdMob
    MobileAds.initialize(this, new OnInitializationCompleteListener() {
      @Override
      public void onInitializationComplete(InitializationStatus initializationStatus) {
        Log.d("AdMob", "Initialization complete");
      }
    });
  }
}
```

#### 2. Capacitorプラグイン使用

`src/lib/ads-native.ts`:
```typescript
import { AdMob, BannerAdOptions, BannerAdSize, BannerAdPosition, AdMobRewardItem } from '@capacitor-community/admob';
import { Capacitor } from '@capacitor/core';

class AdsService {
  private isInitialized = false;

  async initialize() {
    if (!Capacitor.isNativePlatform()) return;

    await AdMob.initialize({
      testingDevices: ['YOUR_TEST_DEVICE_ID'],
      initializeForTesting: true,
    });

    this.isInitialized = true;
  }

  async showNativeBanner() {
    if (!this.isInitialized) await this.initialize();

    const options: BannerAdOptions = {
      adId: 'ca-app-pub-XXXXX/YYYYYYY1',
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
    };

    await AdMob.showBanner(options);
  }

  async showRewardedAd(): Promise<boolean> {
    if (!this.isInitialized) await this.initialize();

    return new Promise(async (resolve) => {
      // Prepare ad
      await AdMob.prepareRewardVideoAd({
        adId: 'ca-app-pub-XXXXX/YYYYYYY2',
      });

      // Listen for reward
      AdMob.addListener('onRewardedVideoAdReward', (reward: AdMobRewardItem) => {
        resolve(true);
      });

      // Listen for close without reward
      AdMob.addListener('onRewardedVideoAdClosed', () => {
        resolve(false);
      });

      // Show ad
      await AdMob.showRewardVideoAd();
    });
  }

  async hideNativeBanner() {
    await AdMob.hideBanner();
  }
}

export const adsService = new AdsService();
```

---

## 収益最適化

### 1. 広告配置最適化

**A/Bテスト項目**:
- [ ] 投稿間の広告頻度（3投稿 vs 5投稿ごと）
- [ ] リワード広告の報酬内容
- [ ] ネイティブ広告のデザイン

### 2. メディエーションウォーターフォール調整

**毎週確認**:
1. AdMob管理画面で各ネットワークのeCPMを確認
2. 優先順位を調整
3. eCPMフロアを更新

**目標eCPM**:
- リワード広告: $15+
- ネイティブ広告: $1.5+
- バナー広告: $0.5+

### 3. 広告リフレッシュ戦略

```typescript
// ネイティブ広告のリフレッシュ間隔
const AD_REFRESH_INTERVAL = 60000; // 60秒

// ユーザーアクティビティベースのリフレッシュ
const shouldRefreshAd = (lastView: Date) => {
  const now = new Date();
  const diff = now.getTime() - lastView.getTime();
  return diff > AD_REFRESH_INTERVAL;
};
```

### 4. 収益予測

**月間アクティブユーザー**: 15,000人
**DAU/MAU比**: 0.25 (3,750 DAU)
**セッション/日**: 2回
**広告表示/セッション**:
- ネイティブ広告: 3回
- リワード広告: 0.5回（オプトイン）

**収益計算**:
```
ネイティブ広告:
3,750 DAU × 2 sessions × 3 ads × $1.50 eCPM / 1000 = $33.75/日

リワード広告:
3,750 DAU × 2 sessions × 0.5 ads × $20 eCPM / 1000 = $75/日

合計: $108.75/日 × 30日 = $3,262.5/月 (約36万円)
```

**収益最大化シナリオ**:
- リワード広告採用率を50% → 80%に向上
- 収益: $3,262 → $4,687/月 (約52万円)

---

## テストモード

### Web版
```env
NEXT_PUBLIC_ADS_TEST_MODE=true
```

### Android版
```typescript
await AdMob.initialize({
  testingDevices: ['YOUR_DEVICE_ID'],
  initializeForTesting: true,
});
```

デバイスIDの取得:
```bash
adb logcat | grep "Use RequestConfiguration"
```

---

## 本番デプロイチェックリスト

- [ ] AdMobアカウント承認済み
- [ ] Unity Adsアカウント承認済み
- [ ] メディエーション設定完了
- [ ] テストモード無効化
- [ ] 本番広告ユニットID設定
- [ ] プライバシーポリシーに広告記載
- [ ] GDPR/CCPA対応（EUユーザー向け）
- [ ] 広告頻度キャップ設定
- [ ] 収益分析ダッシュボード確認

---

## 参考リンク

- [AdMob公式ドキュメント](https://developers.google.com/admob)
- [Unity Ads公式ドキュメント](https://docs.unity.com/ads/)
- [AdMob Mediation Guide](https://developers.google.com/admob/android/mediate)
- [Capacitor AdMobプラグイン](https://github.com/capacitor-community/admob)

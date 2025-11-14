# 広告統合ガイド (Ad Integration Guide)

このドキュメントでは、GameStatsアプリケーションにAdMob広告を統合する方法を説明します。

## 📋 目次

1. [AdMob広告の種類](#admob広告の種類)
2. [Web版での実装状況](#web版での実装状況)
3. [Android移植時の統合手順](#android移植時の統合手順)
4. [使用例](#使用例)
5. [ベストプラクティス](#ベストプラクティス)

## 📱 AdMob広告の種類

### 1. バナー広告 (Banner Ad)
- 画面上部または下部に固定表示される広告
- サイズ: 320x50 (標準バナー)
- 用途: 常時表示、控えめな広告

### 2. インタースティシャル広告 (Interstitial Ad)
- フルスクリーン広告
- タイミング: 画面遷移時、アクション完了時
- 用途: アプリの自然な区切りで表示

### 3. リワード広告 (Reward Ad)
- 視聴完了で報酬を得られる広告
- タイミング: ユーザーが選択
- 用途: 追加機能のアンロック、ポイント獲得

## 🌐 Web版での実装状況

現在のWeb版では、広告システムの**プレースホルダー実装**が完了しています。

### 実装済みファイル

```
lib/ad-service.ts                 # 広告サービス (シングルトン)
components/ads/BannerAd.tsx       # バナー広告コンポーネント
hooks/useInterstitialAd.ts        # インタースティシャル広告フック
hooks/useRewardAd.ts              # リワード広告フック
```

### 機能

- ✅ 広告初期化システム
- ✅ 広告読み込み/表示のAPI
- ✅ コールバック機構 (onAdLoaded, onAdClosed, onUserEarnedReward等)
- ✅ エラーハンドリング
- ✅ ログ出力 (デバッグ用)

### 制限事項

- Web版では実際の広告は表示されません (プレースホルダーのみ)
- 広告表示はコンソールログで確認できます
- リワード広告はシミュレートされた報酬を返します

## 🚀 Android移植時の統合手順

### ステップ1: AdMobアカウント設定

1. [Google AdMob](https://admob.google.com/) にアクセスしてアカウントを作成
2. アプリを登録
3. 広告ユニットを作成:
   - バナー広告ユニット
   - インタースティシャル広告ユニット
   - リワード広告ユニット

### ステップ2: 環境変数設定

`.env`ファイルに広告ユニットIDを設定:

```env
# テスト用ID (開発時)
NEXT_PUBLIC_ADMOB_BANNER_ID="ca-app-pub-3940256099942544/6300978111"
NEXT_PUBLIC_ADMOB_INTERSTITIAL_ID="ca-app-pub-3940256099942544/1033173712"
NEXT_PUBLIC_ADMOB_REWARD_ID="ca-app-pub-3940256099942544/5224354917"

# 本番用ID (リリース時に置き換え)
# NEXT_PUBLIC_ADMOB_BANNER_ID="ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY"
# NEXT_PUBLIC_ADMOB_INTERSTITIAL_ID="ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY"
# NEXT_PUBLIC_ADMOB_REWARD_ID="ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY"
```

### ステップ3: Android依存関係の追加

React Native / Flutter等を使用する場合、AdMobプラグインをインストール:

#### React Native の場合
```bash
npm install react-native-google-mobile-ads
```

#### Flutter の場合
```yaml
dependencies:
  google_mobile_ads: ^3.0.0
```

### ステップ4: AdServiceの実装を置き換え

`lib/ad-service.ts` の TODOコメント部分を実際のAdMob SDKの実装に置き換え:

```typescript
// React Native の場合の例
import MobileAds, {
  BannerAd,
  BannerAdSize,
  InterstitialAd,
  RewardedAd,
} from 'react-native-google-mobile-ads';

// initializeメソッド
async initialize(): Promise<void> {
  if (this.initialized) return;

  await MobileAds().initialize();
  this.initialized = true;
}

// loadBannerメソッド
async loadBanner(adUnitId: string): Promise<void> {
  this.banner = BannerAd({
    adUnitId: adUnitId,
    size: BannerAdSize.BANNER,
  });
  await this.banner.load();
}

// その他のメソッドも同様に実装
```

### ステップ5: AndroidManifest.xml に設定追加

```xml
<manifest>
  <application>
    <!-- AdMob App ID -->
    <meta-data
      android:name="com.google.android.gms.ads.APPLICATION_ID"
      android:value="ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY"/>
  </application>
</manifest>
```

## 💡 使用例

### バナー広告の表示

```tsx
import BannerAd from '@/components/ads/BannerAd';

export default function GamePage() {
  return (
    <div>
      <h1>ゲーム詳細</h1>

      {/* ページ下部にバナー広告を配置 */}
      <BannerAd className="mt-8" />
    </div>
  );
}
```

### インタースティシャル広告の表示

```tsx
import { useInterstitialAd } from '@/hooks/useInterstitialAd';

export default function PostButton() {
  const { showAd, isLoaded } = useInterstitialAd({
    onAdClosed: () => {
      console.log('広告が閉じられました');
      // 次の画面に遷移
      router.push('/feed');
    },
  });

  const handlePost = async () => {
    // 投稿処理
    await createPost(data);

    // 投稿完了後に広告を表示
    if (isLoaded) {
      await showAd();
    }
  };

  return <button onClick={handlePost}>投稿</button>;
}
```

### リワード広告の表示

```tsx
import { useRewardAd } from '@/hooks/useRewardAd';
import { useState } from 'react';

export default function GetCoinsButton() {
  const [coins, setCoins] = useState(0);

  const { showAd, isLoaded } = useRewardAd({
    onUserEarnedReward: (reward) => {
      console.log(`報酬獲得: ${reward.amount} ${reward.type}`);
      setCoins(prev => prev + reward.amount);
    },
    onAdClosed: () => {
      console.log('広告視聴完了');
    },
  });

  return (
    <div>
      <p>所持コイン: {coins}</p>
      <button
        onClick={showAd}
        disabled={!isLoaded}
      >
        広告を見てコインを獲得
      </button>
    </div>
  );
}
```

## 🎯 ベストプラクティス

### 1. 広告表示のタイミング

✅ **良い例:**
- ゲーム検索完了後
- 投稿作成完了後
- 画面遷移の自然な区切り
- ユーザーが報酬目的で選択したとき

❌ **悪い例:**
- アプリ起動直後
- 頻繁すぎる表示 (30秒に1回など)
- ユーザーアクション中の割り込み
- 重要な情報表示中

### 2. 広告の頻度制限

```typescript
// 広告表示の間隔を管理
const MIN_AD_INTERVAL = 60 * 1000; // 60秒
let lastAdTime = 0;

function shouldShowAd(): boolean {
  const now = Date.now();
  if (now - lastAdTime < MIN_AD_INTERVAL) {
    return false;
  }
  lastAdTime = now;
  return true;
}
```

### 3. エラーハンドリング

```typescript
const { showAd } = useInterstitialAd({
  onAdFailedToLoad: (error) => {
    // 広告読み込み失敗時の処理
    console.error('広告の読み込みに失敗:', error);
    // アプリの動作は継続
    proceedWithoutAd();
  },
});
```

### 4. テスト広告IDの使用

開発時は必ずテスト広告IDを使用してください:

```env
# テスト用バナー広告
NEXT_PUBLIC_ADMOB_BANNER_ID="ca-app-pub-3940256099942544/6300978111"

# テスト用インタースティシャル広告
NEXT_PUBLIC_ADMOB_INTERSTITIAL_ID="ca-app-pub-3940256099942544/1033173712"

# テスト用リワード広告
NEXT_PUBLIC_ADMOB_REWARD_ID="ca-app-pub-3940256099942544/5224354917"
```

本番リリース前に実際の広告ユニットIDに置き換えてください。

### 5. ユーザー体験の配慮

- 広告非表示オプション (プレミアム機能) の提供を検討
- リワード広告は完全に任意にする
- 広告表示前に適切なローディング表示
- 広告表示エラー時も正常にアプリが動作するようにする

## 📊 推奨される広告配置

### ホーム画面
- **バナー広告**: 画面下部

### ゲーム詳細画面
- **バナー広告**: 画面下部
- **インタースティシャル広告**: 投稿作成完了後

### フィード画面
- **バナー広告**: 画面上部または下部
- **インタースティシャル広告**: 5件の投稿閲覧後

### 設定画面
- **リワード広告**: 追加機能のアンロック用ボタン

## 🔧 トラブルシューティング

### 広告が表示されない

1. AdMobアカウントが有効化されているか確認
2. 広告ユニットIDが正しいか確認
3. アプリがAdMobに登録されているか確認
4. テスト広告が表示されるか確認
5. インターネット接続を確認

### 本番広告が表示されるまでの待機時間

新しいアプリの場合、AdMobの審査に最大24時間かかることがあります。

## 📚 参考リンク

- [Google AdMob 公式ドキュメント](https://developers.google.com/admob)
- [React Native Google Mobile Ads](https://docs.page/invertase/react-native-google-mobile-ads)
- [Flutter Google Mobile Ads](https://pub.dev/packages/google_mobile_ads)
- [AdMob ポリシー](https://support.google.com/admob/answer/6128543)

## ⚠️ 注意事項

1. **ポリシー違反に注意**: AdMobのポリシーに違反すると、アカウントが停止される可能性があります
2. **無効なトラフィック**: 自分で広告をクリックしないでください
3. **テスト広告**: 開発中は必ずテスト広告IDを使用してください
4. **年齢制限**: 13歳未満のユーザーには広告を表示しないでください (COPPA対応)
5. **プライバシーポリシー**: 広告による個人情報の収集について記載してください

---

以上で広告統合の準備は完了です。Android移植時にこのドキュメントを参照して実装を進めてください。

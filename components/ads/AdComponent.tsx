'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { getMonetizationPlatform, isNative } from '@/lib/platform';

interface AdComponentProps {
  slot?: string; // AdSense slot ID
  format?: 'auto' | 'rectangle' | 'vertical' | 'horizontal';
  className?: string;
}

export default function AdComponent({
  slot = '',
  format = 'auto',
  className = ''
}: AdComponentProps) {
  const native = isNative();
  const { data: sessionData } = useSession();
  const session = native ? null : sessionData;
  const [platform, setPlatform] = useState<'admob' | 'adsense'>('adsense');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    setPlatform(getMonetizationPlatform());
  }, []);

  // プレミアムユーザーは広告非表示
  if (session?.user?.hideAds || session?.user?.isPremium) {
    return null;
  }

  // サーバーサイドでは何も表示しない
  if (!isClient) {
    return null;
  }

  // テストモードチェック
  const isTestMode = process.env.NEXT_PUBLIC_ADS_TEST_MODE === 'true';

  // AdMob（Android/iOS）
  if (platform === 'admob') {
    // TODO: AdMob Capacitor プラグイン実装
    // 現時点ではプレースホルダー
    return (
      <div className={`bg-dark-800 border border-dark-700 rounded-lg p-4 ${className}`}>
        <div className="text-center text-gray-500 text-sm">
          {isTestMode ? 'AdMob Test Ad' : 'AdMob Ad'}
        </div>
      </div>
    );
  }

  // AdSense（Web）
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

  if (!clientId && !isTestMode) {
    return null;
  }

  return (
    <div className={`ad-container ${className}`}>
      {isTestMode ? (
        // テストモード: プレースホルダー表示
        <div className="bg-dark-800 border border-dark-700 rounded-lg p-4">
          <div className="text-center text-gray-500 text-sm">
            AdSense Test Ad (Format: {format})
          </div>
        </div>
      ) : (
        // 本番モード: Google AdSense
        <ins
          className="adsbygoogle"
          style={{ display: 'block' }}
          data-ad-client={clientId}
          data-ad-slot={slot}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      )}
    </div>
  );
}

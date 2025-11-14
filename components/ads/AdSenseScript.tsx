'use client';

import { useEffect } from 'react';
import Script from 'next/script';
import { isWeb } from '@/lib/platform';

export default function AdSenseScript() {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  const isTestMode = process.env.NEXT_PUBLIC_ADS_TEST_MODE === 'true';

  // Web版のみAdSenseスクリプトをロード
  if (!isWeb() || !clientId || isTestMode) {
    return null;
  }

  return (
    <>
      <Script
        async
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`}
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />
      <Script id="adsense-init" strategy="afterInteractive">
        {`
          (adsbygoogle = window.adsbygoogle || []).push({});
        `}
      </Script>
    </>
  );
}

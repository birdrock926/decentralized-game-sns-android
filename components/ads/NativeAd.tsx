'use client';

import { useEffect, useRef } from 'react';

interface NativeAdProps {
  slot?: string;
  className?: string;
}

export default function NativeAd({ slot = '1234567890', className = '' }: NativeAdProps) {
  const adRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const loadAd = () => {
      try {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      } catch (error) {
        console.error('Ad load error:', error);
      }
    };

    // Check if script is already loaded
    if (document.querySelector('script[src*="adsbygoogle"]')) {
      loadAd();
    } else {
      const script = document.createElement('script');
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}`;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.onload = loadAd;
      document.head.appendChild(script);
    }
  }, []);

  // Test mode placeholder
  if (process.env.NEXT_PUBLIC_ADS_TEST_MODE === 'true' || !process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID) {
    return (
      <div className={`bg-dark-800/30 border border-dark-700 rounded-xl p-6 ${className}`}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-gray-500 uppercase tracking-wide">スポンサー</span>
          <span className="text-xs text-gray-600">広告</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 bg-dark-700 rounded-lg flex-shrink-0"></div>
          <div className="flex-1">
            <div className="h-5 bg-dark-700 rounded-md w-3/4 mb-2"></div>
            <div className="h-4 bg-dark-700 rounded-md w-full mb-2"></div>
            <div className="h-3 bg-dark-700 rounded-md w-1/2"></div>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <div className="h-9 bg-primary-500/20 rounded-lg flex-1"></div>
        </div>
      </div>
    );
  }

  return (
    <div ref={adRef} className={`native-ad-container ${className}`}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-format="fluid"
        data-ad-layout-key="-fb+5w+4e-db+86"
        data-ad-client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}
        data-ad-slot={slot}
      ></ins>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { adService } from '@/lib/ad-service';

interface BannerAdProps {
  className?: string;
  adUnitId?: string;
}

/**
 * Banner Ad Component
 *
 * For web: Shows placeholder banner
 * For Android: Replace with actual AdMob BannerAd implementation
 *
 * Usage:
 * <BannerAd adUnitId={process.env.NEXT_PUBLIC_ADMOB_BANNER_ID} />
 */
export default function BannerAd({ className = '', adUnitId }: BannerAdProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadAd = async () => {
      try {
        await adService.initialize();

        const unitId = adUnitId || process.env.NEXT_PUBLIC_ADMOB_BANNER_ID || 'demo-banner-id';
        await adService.loadBanner(unitId);

        setIsLoaded(true);
      } catch (error) {
        console.error('[BannerAd] Failed to load banner ad:', error);
      }
    };

    loadAd();
  }, [adUnitId]);

  // For web: Show placeholder banner
  // For Android: This component will be replaced with actual AdMob BannerAd
  if (!isLoaded) {
    return null;
  }

  return (
    <div
      className={`w-full bg-gradient-to-r from-dark-800/50 to-dark-700/50 border border-dark-600 rounded-lg flex items-center justify-center ${className}`}
      style={{ minHeight: '50px' }}
    >
      <p className="text-xs text-gray-500">広告スペース (320x50)</p>
    </div>
  );
}

'use client';

import { useState, useEffect, useCallback } from 'react';
import { adService } from '@/lib/ad-service';

/**
 * Hook for managing interstitial ads
 *
 * For web: Logs ad events
 * For Android: Replace with actual AdMob implementation
 *
 * Usage:
 * const { showAd, isLoaded, isLoading } = useInterstitialAd({
 *   adUnitId: process.env.NEXT_PUBLIC_ADMOB_INTERSTITIAL_ID,
 *   onAdClosed: () => console.log('Ad closed'),
 * });
 */

interface UseInterstitialAdOptions {
  adUnitId?: string;
  onAdLoaded?: () => void;
  onAdFailedToLoad?: (error: Error) => void;
  onAdOpened?: () => void;
  onAdClosed?: () => void;
  onAdImpression?: () => void;
}

export function useInterstitialAd(options: UseInterstitialAdOptions = {}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const {
    adUnitId,
    onAdLoaded,
    onAdFailedToLoad,
    onAdOpened,
    onAdClosed,
    onAdImpression,
  } = options;

  // Load ad
  const loadAd = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      await adService.initialize();

      const unitId = adUnitId || process.env.NEXT_PUBLIC_ADMOB_INTERSTITIAL_ID || 'demo-interstitial-id';
      await adService.loadInterstitial(unitId);

      setIsLoaded(true);
      onAdLoaded?.();
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to load interstitial ad');
      setError(error);
      onAdFailedToLoad?.(error);
    } finally {
      setIsLoading(false);
    }
  }, [adUnitId, onAdLoaded, onAdFailedToLoad]);

  // Show ad
  const showAd = useCallback(async () => {
    if (!isLoaded) {
      console.warn('[useInterstitialAd] Ad not loaded yet');
      return false;
    }

    try {
      onAdOpened?.();

      const shown = await adService.showInterstitial();

      onAdImpression?.();

      // Simulate ad closed after 3 seconds for web demo
      setTimeout(() => {
        onAdClosed?.();
        setIsLoaded(false);
        // Auto-reload next ad
        loadAd();
      }, 3000);

      return shown;
    } catch (err) {
      console.error('[useInterstitialAd] Failed to show ad:', err);
      return false;
    }
  }, [isLoaded, onAdOpened, onAdClosed, onAdImpression, loadAd]);

  // Load ad on mount
  useEffect(() => {
    loadAd();
  }, [loadAd]);

  return {
    isLoaded,
    isLoading,
    error,
    loadAd,
    showAd,
  };
}

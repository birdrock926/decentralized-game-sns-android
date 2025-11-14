'use client';

import { useState, useEffect, useCallback } from 'react';
import { adService, RewardAdResult } from '@/lib/ad-service';

/**
 * Hook for managing reward ads
 *
 * For web: Simulates reward ad flow
 * For Android: Replace with actual AdMob implementation
 *
 * Usage:
 * const { showAd, isLoaded } = useRewardAd({
 *   adUnitId: process.env.NEXT_PUBLIC_ADMOB_REWARD_ID,
 *   onUserEarnedReward: (reward) => {
 *     console.log(`Earned ${reward.amount} ${reward.type}`);
 *   },
 * });
 */

interface UseRewardAdOptions {
  adUnitId?: string;
  onAdLoaded?: () => void;
  onAdFailedToLoad?: (error: Error) => void;
  onAdOpened?: () => void;
  onAdClosed?: () => void;
  onUserEarnedReward?: (reward: RewardAdResult) => void;
  onAdImpression?: () => void;
}

export function useRewardAd(options: UseRewardAdOptions = {}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isShowing, setIsShowing] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const {
    adUnitId,
    onAdLoaded,
    onAdFailedToLoad,
    onAdOpened,
    onAdClosed,
    onUserEarnedReward,
    onAdImpression,
  } = options;

  // Load ad
  const loadAd = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      await adService.initialize();

      const unitId = adUnitId || process.env.NEXT_PUBLIC_ADMOB_REWARD_ID || 'demo-reward-id';
      await adService.loadReward(unitId);

      setIsLoaded(true);
      onAdLoaded?.();
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to load reward ad');
      setError(error);
      onAdFailedToLoad?.(error);
    } finally {
      setIsLoading(false);
    }
  }, [adUnitId, onAdLoaded, onAdFailedToLoad]);

  // Show ad
  const showAd = useCallback(async () => {
    if (!isLoaded) {
      console.warn('[useRewardAd] Ad not loaded yet');
      return false;
    }

    if (isShowing) {
      console.warn('[useRewardAd] Ad is already showing');
      return false;
    }

    try {
      setIsShowing(true);
      onAdOpened?.();

      const reward = await adService.showReward();

      onAdImpression?.();

      // Simulate watching ad for 5 seconds on web
      setTimeout(() => {
        if (reward) {
          onUserEarnedReward?.(reward);
        }

        onAdClosed?.();
        setIsShowing(false);
        setIsLoaded(false);

        // Auto-reload next ad
        loadAd();
      }, 5000);

      return true;
    } catch (err) {
      console.error('[useRewardAd] Failed to show ad:', err);
      setIsShowing(false);
      return false;
    }
  }, [isLoaded, isShowing, onAdOpened, onAdClosed, onUserEarnedReward, onAdImpression, loadAd]);

  // Load ad on mount
  useEffect(() => {
    loadAd();
  }, [loadAd]);

  return {
    isLoaded,
    isLoading,
    isShowing,
    error,
    loadAd,
    showAd,
  };
}

/**
 * プラットフォーム検出ユーティリティ
 * Android/iOS（Capacitor）とWeb（ブラウザ）を判別
 */

import { Capacitor } from '@capacitor/core';

// Capacitorプラットフォーム検出
export const isNative = () => {
  if (typeof window === 'undefined') return false;
  return Capacitor.isNativePlatform();
};

export const isAndroid = () => {
  if (typeof window === 'undefined') return false;
  return Capacitor.getPlatform() === 'android';
};

export const isIOS = () => {
  if (typeof window === 'undefined') return false;
  return Capacitor.getPlatform() === 'ios';
};

export const isWeb = () => {
  if (typeof window === 'undefined') return true;
  return Capacitor.getPlatform() === 'web';
};

// プラットフォーム名取得
export const getPlatform = (): 'android' | 'ios' | 'web' => {
  if (typeof window === 'undefined') return 'web';

  const platform = Capacitor.getPlatform();
  if (platform === 'android') return 'android';
  if (platform === 'ios') return 'ios';
  return 'web';
};

// 収益化プラットフォーム判定
export const getMonetizationPlatform = (): 'admob' | 'adsense' => {
  return isNative() ? 'admob' : 'adsense';
};

// サブスクリプションプロバイダー判定
export const getSubscriptionProvider = (): 'play-billing' | 'stripe' => {
  return isAndroid() ? 'play-billing' : 'stripe';
};

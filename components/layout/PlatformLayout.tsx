'use client';

import { useEffect, useState } from 'react';
import { getPlatform } from '@/lib/platform';
import NativeLayout from './native/NativeLayout';
import WebLayout from './web/WebLayout';

interface PlatformLayoutProps {
  children: React.ReactNode;
}

/**
 * プラットフォーム判定レイアウト
 *
 * プラットフォームを判定し、適切なレイアウトコンポーネントに振り分けます：
 * - Android/iOS → native/NativeLayout.tsx
 * - Web → web/WebLayout.tsx
 *
 * レイアウトをカスタマイズする場合は、各フォルダ内のファイルを編集してください：
 * - components/layout/native/ ... Android/iOS用レイアウト
 * - components/layout/web/ ... Web用レイアウト
 */
export default function PlatformLayout({ children }: PlatformLayoutProps) {
  const [platform, setPlatform] = useState<'android' | 'ios' | 'web'>('web');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    setPlatform(getPlatform());
  }, []);

  // Android/iOSネイティブアプリ用レイアウト
  if (isClient && (platform === 'android' || platform === 'ios')) {
    return <NativeLayout>{children}</NativeLayout>;
  }

  // Web用レイアウト
  return <WebLayout>{children}</WebLayout>;
}

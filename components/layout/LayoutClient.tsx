'use client';

import { useEffect } from 'react';
import { isNative } from '@/lib/platform';
import BottomNav from './BottomNav';
import Footer from './Footer';

export default function LayoutClient() {
  const native = isNative();

  // Android/iOS版の場合、ボトムナビゲーションバーの分だけ下部パディングを追加
  useEffect(() => {
    if (native) {
      document.documentElement.classList.add('has-bottom-nav');
    } else {
      document.documentElement.classList.remove('has-bottom-nav');
    }

    return () => {
      document.documentElement.classList.remove('has-bottom-nav');
    };
  }, [native]);

  return (
    <>
      {/* Web版のみFooterを表示 */}
      {!native && <Footer />}

      {/* Android/iOS版のみボトムナビゲーションバーを表示 */}
      {native && <BottomNav />}
    </>
  );
}

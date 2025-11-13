'use client';

import NativeHeader from './NativeHeader';
import NativeBottomNav from './NativeBottomNav';

interface NativeLayoutProps {
  children: React.ReactNode;
}

/**
 * Android/iOS ネイティブアプリ用レイアウト
 * - シンプルなヘッダー（タイトル + 通知アイコン）
 * - ボトムタブナビゲーション
 * - モバイル最適化されたスペーシング
 */
export default function NativeLayout({ children }: NativeLayoutProps) {
  return (
    <div className="min-h-screen bg-dark-900 text-gray-100">
      <NativeHeader />

      {/* メインコンテンツ */}
      <main className="pb-16 px-4 py-4">
        {children}
      </main>

      <NativeBottomNav />
    </div>
  );
}

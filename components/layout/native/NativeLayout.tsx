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

      {/* Steam商標表記（Native版） */}
      <div className="fixed bottom-16 left-0 right-0 bg-dark-900/95 backdrop-blur-sm border-t border-dark-700 px-4 py-2">
        <p className="text-center text-[10px] text-gray-600 leading-tight">
          Steam及びSteamロゴは、Valve Corporationの商標です。当サービスはValveと提携していません。
        </p>
      </div>

      <NativeBottomNav />
    </div>
  );
}

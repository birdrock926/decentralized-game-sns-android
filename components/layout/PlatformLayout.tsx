'use client';

import { useEffect, useState } from 'react';
import { isNative, getPlatform } from '@/lib/platform';
import Header from './Header';
import { Home, Search, Bell, User } from 'lucide-react';
import Link from 'next/link';

interface PlatformLayoutProps {
  children: React.ReactNode;
}

export default function PlatformLayout({ children }: PlatformLayoutProps) {
  const [platform, setPlatform] = useState<'android' | 'ios' | 'web'>('web');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    setPlatform(getPlatform());
  }, []);

  // Android/iOSネイティブアプリ用レイアウト
  if (isClient && (platform === 'android' || platform === 'ios')) {
    return (
      <div className="min-h-screen bg-dark-900 text-gray-100">
        {/* ネイティブアプリ用ヘッダー（シンプル） */}
        <header className="sticky top-0 z-30 bg-dark-800 border-b border-dark-700 px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold gradient-text">GameStats</h1>
            <Link href="/notifications" className="relative">
              <Bell className="w-6 h-6 text-gray-400" />
            </Link>
          </div>
        </header>

        {/* メインコンテンツ */}
        <main className="pb-16 px-4 py-4">
          {children}
        </main>

        {/* ボトムナビゲーション（タブバー） */}
        <nav className="fixed bottom-0 left-0 right-0 bg-dark-800 border-t border-dark-700 safe-area-inset-bottom">
          <div className="flex items-center justify-around py-2">
            <Link href="/" className="flex flex-col items-center gap-1 px-3 py-2">
              <Home className="w-6 h-6" />
              <span className="text-xs">ホーム</span>
            </Link>
            <Link href="/games" className="flex flex-col items-center gap-1 px-3 py-2">
              <Search className="w-6 h-6" />
              <span className="text-xs">検索</span>
            </Link>
            <Link href="/notifications" className="flex flex-col items-center gap-1 px-3 py-2">
              <Bell className="w-6 h-6" />
              <span className="text-xs">通知</span>
            </Link>
            <Link href="/profile" className="flex flex-col items-center gap-1 px-3 py-2">
              <User className="w-6 h-6" />
              <span className="text-xs">プロフィール</span>
            </Link>
          </div>
        </nav>
      </div>
    );
  }

  // Web用レイアウト（既存のHeaderを使用）
  return (
    <>
      <Header />
      <main>
        {children}
      </main>
    </>
  );
}

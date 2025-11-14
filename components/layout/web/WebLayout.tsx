'use client';

import Header from '../Header';
import Footer from '../Footer';

interface WebLayoutProps {
  children: React.ReactNode;
}

/**
 * Web用レイアウト
 * - 既存のHeaderコンポーネントを使用
 * - デスクトップ/モバイル対応
 * - サイドバー等は各ページで個別に実装
 */
export default function WebLayout({ children }: WebLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}

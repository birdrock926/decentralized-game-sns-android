'use client';

import Header from '../Header';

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
    <>
      <Header />
      <main className="min-h-screen">
        {children}
      </main>
    </>
  );
}

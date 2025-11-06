'use client';

import { SessionProvider } from 'next-auth/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { useState } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        // クライアント側最適化: キャッシュ時間を大幅に延長
        staleTime: 10 * 60 * 1000, // 10分（従来: 1分）
        gcTime: 30 * 60 * 1000, // 30分（ガベージコレクション時間）

        // 不要な再フェッチを無効化してAPIコール削減
        refetchOnWindowFocus: false, // ウィンドウフォーカス時の再取得を無効化
        refetchOnReconnect: false,   // 再接続時の再取得を無効化
        refetchOnMount: false,       // マウント時の再取得を無効化（キャッシュを優先）

        // リトライ設定の最適化
        retry: 1,        // 1回のみリトライ（デフォルト: 3回）
        retryDelay: 1000, // 1秒後にリトライ
      },
      mutations: {
        // ミューテーションのリトライ設定
        retry: 1,
        retryDelay: 1000,
      },
    },
  }));

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e293b',
              color: '#fff',
              border: '1px solid #334155',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </QueryClientProvider>
    </SessionProvider>
  );
}

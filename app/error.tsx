'use client';

import { useEffect } from 'react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error to console or error reporting service
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <Card className="max-w-lg w-full p-8 text-center">
        <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="text-red-500" size={32} />
        </div>

        <h2 className="text-2xl font-bold mb-2">エラーが発生しました</h2>
        <p className="text-gray-400 mb-6">
          申し訳ございません。予期しないエラーが発生しました。
        </p>

        {process.env.NODE_ENV === 'development' && (
          <div className="mb-6 p-4 bg-dark-900 rounded-lg text-left">
            <p className="text-xs text-gray-500 mb-2">デバッグ情報:</p>
            <code className="text-xs text-red-400 break-all">
              {error.message}
            </code>
          </div>
        )}

        <div className="flex gap-3 justify-center">
          <Button
            variant="primary"
            onClick={() => reset()}
            leftIcon={<RefreshCw size={18} />}
          >
            再試行
          </Button>
          <Link href="/">
            <Button variant="secondary" leftIcon={<Home size={18} />}>
              ホームに戻る
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

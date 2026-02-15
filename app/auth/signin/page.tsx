'use client';

import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

function SignInContent() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';
  const error = searchParams.get('error');
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const providerParam = (searchParams.get('provider') || '') as 'google' | 'discord' | 'line' | 'steam' | '';

  const handleSignIn = async (provider: 'google' | 'discord' | 'line' | 'steam') => {
    try {
      setLoading(true);
      setAuthError(null);

      // Use the NextAuth signIn helper (POST + CSRF)
      const result = await signIn(provider, {
        callbackUrl,
        redirect: true,
      });

      // If signIn returns an error (instead of redirecting)
      if (result?.error) {
        setAuthError('認証サービスへの接続に失敗しました。サーバー設定を確認してください。');
      }
    } catch (err) {
      console.error('Sign in error:', err);
      setAuthError('認証エラーが発生しました。しばらく経ってから再度お試しください。');
    } finally {
      setLoading(false);
    }
  };

  const handleTwitterSignIn = async () => {
    setAuthError('Twitterログインは現在無効です');
  };

  // Auto start provider sign-in when opened with ?provider=...
  useEffect(() => {
    if (!providerParam) return;
    if (providerParam !== 'google' && providerParam !== 'discord' && providerParam !== 'line' && providerParam !== 'steam') {
      return;
    }
    // Fire-and-forget; NextAuth will redirect away.
    handleSignIn(providerParam);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerParam]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">
            <span className="gradient-text">GameStats</span>
          </h1>
          <p className="text-gray-400">ログインしてゲームコミュニティに参加</p>
        </div>

        {(error || authError) && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg">
            <p className="text-red-500 text-sm text-center">
              {authError || (error === 'OAuthAccountNotLinked'
                ? 'このメールアドレスは別の方法で登録されています'
                : error === 'Configuration'
                ? '認証サービスが正しく設定されていません。管理者にお問い合わせください。'
                : 'ログインに失敗しました')}
            </p>
          </div>
        )}

        <div className="space-y-4">
          <Button
            variant="ghost"
            size="lg"
            className="w-full"
            onClick={() => handleSignIn('google')}
            disabled={loading}
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Googleでログイン
          </Button>

          <Button
            variant="ghost"
            size="lg"
            className="w-full"
            onClick={handleTwitterSignIn}
            disabled={loading}
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
            </svg>
            Twitterでログイン
          </Button>
        </div>

        <p className="text-center text-sm text-gray-500 mt-8">
          ログインすることで、
          <Link href="/terms" className="text-primary-500 hover:underline">
            利用規約
          </Link>
          と
          <Link href="/privacy" className="text-primary-500 hover:underline">
            プライバシーポリシー
          </Link>
          に同意したものとみなされます
        </p>
      </Card>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div>読み込み中...</div>}>
      <SignInContent />
    </Suspense>
  );
}

'use client';

import Link from 'next/link';
import { Search, TrendingUp, Users, Star, ThumbsUp } from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isNative } from '@/lib/platform';

export default function Home() {
  const native = isNative();
  const { data: sessionData, status: sessionStatus } = useSession();
  const session = native ? null : sessionData;
  const status = native ? 'unauthenticated' : sessionStatus;
  const router = useRouter();

  // Redirect authenticated users to feed (Web版のみ)
  useEffect(() => {
    if (!native && status === 'authenticated') {
      router.push('/feed');
    }
  }, [native, status, router]);

  // Show loading state while checking authentication (Web版のみ)
  if (!native && status === 'loading') {
    return null;
  }

  // Show landing page for unauthenticated users
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-4">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 via-transparent to-accent-500/20"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="gradient-text">GameStats</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
              Steamゲームの同接数をリアルタイムで検索し、
              <br />
              コミュニティでゲームの推薦を共有しよう
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/games">
                <Button variant="primary" size="lg" leftIcon={<Search size={20} />}>
                  ゲームを検索
                </Button>
              </Link>
              <Link href="/posts">
                <Button variant="secondary" size="lg" leftIcon={<Star size={20} />}>
                  投稿を見る
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-dark-900/50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            主な機能
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card gradient hover className="p-8">
              <div className="w-12 h-12 bg-primary-500/20 rounded-lg flex items-center justify-center mb-4">
                <TrendingUp size={24} className="text-primary-500" />
              </div>
              <h3 className="text-xl font-bold mb-2">リアルタイム統計</h3>
              <p className="text-gray-400">
                Steamゲームの同接数をリアルタイムで確認。
                トレンドのゲームをいち早く発見できます。
              </p>
            </Card>

            <Card gradient hover className="p-8">
              <div className="w-12 h-12 bg-accent-500/20 rounded-lg flex items-center justify-center mb-4">
                <Star size={24} className="text-accent-500" />
              </div>
              <h3 className="text-xl font-bold mb-2">ゲーム推薦</h3>
              <p className="text-gray-400">
                お気に入りのゲームを投稿して、コミュニティと共有。
                いいね機能でお互いの推薦を評価できます。
              </p>
            </Card>

            <Card gradient hover className="p-8">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
                <Users size={24} className="text-green-500" />
              </div>
              <h3 className="text-xl font-bold mb-2">ソーシャル機能</h3>
              <p className="text-gray-400">
                他のゲーマーをフォローして、Twitterへの自動シェア機能で
                お気に入りの投稿を簡単に共有。
              </p>
            </Card>

            <Card gradient hover className="p-8">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
                <ThumbsUp size={24} className="text-purple-500" />
              </div>
              <h3 className="text-xl font-bold mb-2">ユーザーレビュー</h3>
              <p className="text-gray-400">
                Steamのユーザーレビューを統合表示。肯定的評価の
                割合やレビュー数を即座にチェック。
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            今すぐ始めよう
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            無料でアカウントを作成して、ゲームコミュニティに参加しましょう
          </p>
          <Link href="/auth/signin">
            <Button variant="primary" size="lg">
              無料で始める
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

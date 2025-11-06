'use client';

import Link from 'next/link';
import { Search, TrendingUp, Users, Star, Tag, BarChart3, ThumbsUp } from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Redirect authenticated users to feed
  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/feed');
    }
  }, [status, router]);

  // Show loading state while checking authentication
  if (status === 'loading') {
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
              Steam、Itch.ioのゲーム同接数をリアルタイムで検索し、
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
                Steam、Itch.ioのゲーム同接数をリアルタイムで確認。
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
              <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center mb-4">
                <Tag size={24} className="text-red-500" />
              </div>
              <h3 className="text-xl font-bold mb-2">セール情報</h3>
              <p className="text-gray-400">
                お得なセール情報を自動で検出。価格推移グラフで
                購入のベストタイミングを判断できます。
              </p>
            </Card>

            <Card gradient hover className="p-8">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
                <BarChart3 size={24} className="text-blue-500" />
              </div>
              <h3 className="text-xl font-bold mb-2">価格履歴追跡</h3>
              <p className="text-gray-400">
                ゲームの価格変動を自動記録。過去の最安値や
                価格トレンドを一目で確認できます。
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

      {/* Sales Highlight Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-red-500/10 to-orange-500/10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-red-500/20 px-4 py-2 rounded-full mb-4">
              <Tag className="text-red-400" size={20} />
              <span className="text-red-400 font-semibold">お得な情報</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              セール情報をお見逃しなく
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              価格履歴を自動追跡し、お得なセール情報を見つけましょう
            </p>
          </div>
          <div className="flex justify-center">
            <Link href="/sales">
              <Button variant="primary" size="lg" leftIcon={<Tag size={20} />}>
                セール中のゲームを見る
              </Button>
            </Link>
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

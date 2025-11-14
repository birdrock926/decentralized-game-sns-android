'use client';

import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { Home, TrendingUp } from 'lucide-react';
import PostsList from '@/components/posts/PostsList';
import PopularTags from '@/components/tags/PopularTags';
import Card from '@/components/ui/Card';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { SteamClient } from '@/lib/steam-client';
import { isNative } from '@/lib/platform';

interface TrendingGame {
  id: string;
  name: string;
  image?: string;
  platform: 'steam';
  currentPlayers?: number;
}

// 人気ゲームのID（Steamのトップゲーム）
const POPULAR_GAME_IDS = [
  '730',     // CS:GO
  '570',     // Dota 2
  '440',     // TF2
  '1172470', // Apex Legends
  '1245620', // Elden Ring
  '271590',  // GTA V
];

export default function FeedPage() {
  const native = isNative();
  const { data: sessionData, status: sessionStatus } = useSession();
  const session = native ? null : sessionData;
  const status = native ? 'unauthenticated' : sessionStatus;

  // Redirect to home if not authenticated (Web版のみ)
  if (!native && status === 'unauthenticated') {
    redirect('/');
  }

  // クライアント側から直接Steam APIを呼び出し（1分ごとに自動更新）
  const { data: trendingGames } = useQuery<TrendingGame[]>({
    queryKey: ['trending-games-mini'],
    queryFn: async () => {
      const games = await SteamClient.batchGetGames(POPULAR_GAME_IDS);
      return games
        .sort((a, b) => {
          const aPlayers = a.currentPlayers || 0;
          const bPlayers = b.currentPlayers || 0;
          return bPlayers - aPlayers;
        })
        .slice(0, 3); // Top 3 only
    },
    refetchInterval: 60000, // 1分ごとに自動更新
    staleTime: 30000, // 30秒間はキャッシュを新鮮とみなす
  });

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Feed */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-8">
              <Home className="text-primary-500" size={32} />
              <div>
                <h1 className="text-4xl font-bold">
                  <span className="gradient-text">フィード</span>
                </h1>
                <p className="text-gray-400 mt-1">
                  おかえりなさい、{session?.user?.name}さん
                </p>
              </div>
            </div>

            <PostsList />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Trending Games */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="text-primary-500" size={20} />
                <h2 className="text-xl font-bold">トレンドゲーム</h2>
              </div>
              {trendingGames && trendingGames.length > 0 ? (
                <div className="space-y-3">
                  {trendingGames.map((game, index) => (
                    <Link
                      key={`${game.platform}-${game.id}`}
                      href={`/game?platform=${game.platform}&id=${game.id}`}
                    >
                      <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-dark-700/50 transition-colors">
                        <div className="text-primary-400 font-bold text-sm">
                          #{index + 1}
                        </div>
                        {game.image && (
                          <div className="relative w-12 h-12 rounded overflow-hidden flex-shrink-0">
                            <Image
                              src={game.image}
                              alt={game.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium text-sm line-clamp-1">
                            {game.name}
                          </p>
                          <p className="text-gray-400 text-xs">
                            {game.currentPlayers?.toLocaleString() || '0'} プレイヤー
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-sm">読み込み中...</p>
              )}
              {!isNative() && (
                <Link href="/trending">
                  <div className="mt-4 text-center text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors">
                    もっと見る →
                  </div>
                </Link>
              )}
            </Card>

            {/* Popular Tags */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">人気タグ</h2>
              <PopularTags limit={10} />
            </Card>

            {/* Quick Links */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">クイックリンク</h2>
              <div className="space-y-2">
                <Link
                  href="/games"
                  className="block text-gray-300 hover:text-white transition-colors"
                >
                  ゲーム検索
                </Link>
                <Link
                  href="/posts"
                  className="block text-gray-300 hover:text-white transition-colors"
                >
                  全ての投稿
                </Link>
                <Link
                  href={`/users/${session?.user?.id}`}
                  className="block text-gray-300 hover:text-white transition-colors"
                >
                  マイプロフィール
                </Link>
                <Link
                  href="/settings"
                  className="block text-gray-300 hover:text-white transition-colors"
                >
                  設定
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

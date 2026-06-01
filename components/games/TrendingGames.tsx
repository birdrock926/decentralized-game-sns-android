'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import Image from 'next/image';
import { TrendingUp, Users, RefreshCw } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import apiClient from '@/lib/api-client';
import { formatNumber } from '@/lib/utils';

interface TrendingGame {
  gameId: string;
  rank: number;
  playerCount: number;
  gameName: string | null;
  gameImage: string | null;
  updatedAt: string;
}

export default function TrendingGames() {
  const [displayCount, setDisplayCount] = useState(9);

  const { data: games, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['trending-games'],
    queryFn: async () => {
      const response = await apiClient.get('/api/trending-games');
      return response.data as TrendingGame[];
    },
    staleTime: 5 * 60 * 1000, // 5分間キャッシュ
  });

  const handleRefresh = async () => {
    await refetch();
  };

  const handleLoadMore = () => {
    setDisplayCount((prev) => Math.min(prev + 6, games?.length || 30));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen py-8 px-4 flex items-center justify-center">
        <Loading size="lg" text="トレンドゲームを読み込み中..." />
      </div>
    );
  }

  const displayedGames = games?.slice(0, displayCount) || [];
  const hasMore = displayCount < (games?.length || 0);

  // Empty state
  if (!isLoading && (!games || games.length === 0)) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3">
              <TrendingUp className="text-accent-500" size={40} />
              トレンドゲーム
            </h1>
            <p className="text-gray-400">
              現在最も多くプレイされているゲーム
            </p>
          </div>
          <Card className="p-8 text-center">
            <p className="text-gray-400 text-lg mb-4">
              トレンドゲームデータがまだ更新されていません。
            </p>
            <p className="text-gray-500 text-sm">
              管理者がデータを更新するまでお待ちください。
            </p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3">
              <TrendingUp className="text-accent-500" size={40} />
              トレンドゲーム
            </h1>
            <p className="text-gray-400">
              現在最も多くプレイされているゲーム
            </p>
          </div>
          <Button
            variant="ghost"
            leftIcon={<RefreshCw size={18} className={isFetching ? 'animate-spin' : ''} />}
            onClick={handleRefresh}
            disabled={isFetching}
            size="sm"
          >
            {isFetching ? '更新中...' : '更新'}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedGames.map((game) => (
            <Link
              key={game.gameId}
              href={`/game?platform=steam&id=${game.gameId}`}
              className="group"
            >
              <Card className="overflow-hidden hover:ring-2 hover:ring-primary-500 transition-all duration-200">
                <div className="relative h-48 w-full">
                  {game.gameImage && (
                    <Image
                      src={game.gameImage}
                      alt={game.gameName || 'Game'}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  )}
                  <div className="absolute top-2 left-2 bg-accent-500 text-white font-bold px-3 py-1 rounded-full text-sm">
                    #{game.rank}
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="font-bold text-lg mb-2 group-hover:text-primary-400 transition-colors">
                    {game.gameName || `Game ${game.gameId}`}
                  </h3>

                  <div className="flex items-center gap-2 text-gray-400">
                    <Users size={18} className="text-primary-500" />
                    <span className="font-semibold text-white">
                      {formatNumber(game.playerCount)}
                    </span>
                    <span className="text-sm">プレイヤー</span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {hasMore && (
          <div className="flex justify-center mt-8">
            <Button
              variant="primary"
              onClick={handleLoadMore}
              size="lg"
            >
              もっと見る ({displayCount} / {games?.length || 0})
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

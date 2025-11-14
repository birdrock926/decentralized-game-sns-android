'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import Image from 'next/image';
import { TrendingUp, Users, RefreshCw } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { SteamClient } from '@/lib/steam-client';
import { formatNumber } from '@/lib/utils';

// 人気ゲームID
const POPULAR_GAME_IDS = [
  '730',     // CS2
  '570',     // Dota 2
  '440',     // TF2
  '1172470', // Apex Legends
  '1245620', // Elden Ring
  '271590',  // GTA V
  '1938090', // Call of Duty
  '252490',  // Rust
  '578080',  // PUBG
  '2357570', // Helldivers 2
  '1086940', // Baldur's Gate 3
  '1966720', // Starfield
  '2358720', // Black Myth: Wukong
  '1174180', // Red Dead Redemption 2
  '292030',  // The Witcher 3
];

export default function TrendingGames() {
  const [displayCount, setDisplayCount] = useState(9);

  const { data: games, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['trending-games'],
    queryFn: async () => {
      const allGames = await SteamClient.batchGetGames(POPULAR_GAME_IDS);
      // プレイヤー数でソート
      return allGames.sort((a, b) => {
        const aPlayers = a.currentPlayers || 0;
        const bPlayers = b.currentPlayers || 0;
        return bPlayers - aPlayers;
      });
    },
    staleTime: 5 * 60 * 1000, // 5分間キャッシュ
  });

  const handleRefresh = async () => {
    await refetch();
  };

  const handleLoadMore = () => {
    setDisplayCount((prev) => Math.min(prev + 6, POPULAR_GAME_IDS.length));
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
          {displayedGames.map((game, index) => (
            <Link
              key={game.id}
              href={`/game?platform=${game.platform}&id=${game.id}`}
              className="group"
            >
              <Card className="overflow-hidden hover:ring-2 hover:ring-primary-500 transition-all duration-200">
                <div className="relative h-48 w-full">
                  {game.image && (
                    <Image
                      src={game.image}
                      alt={game.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  )}
                  <div className="absolute top-2 left-2 bg-accent-500 text-white font-bold px-3 py-1 rounded-full text-sm">
                    #{index + 1}
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="font-bold text-lg mb-2 group-hover:text-primary-400 transition-colors">
                    {game.name}
                  </h3>

                  <div className="flex items-center gap-2 text-gray-400">
                    <Users size={18} className="text-primary-500" />
                    <span className="font-semibold text-white">
                      {game.currentPlayers
                        ? formatNumber(game.currentPlayers)
                        : 'N/A'}
                    </span>
                    <span className="text-sm">プレイヤー</span>
                  </div>

                  {game.price && (
                    <div className="mt-2 text-sm text-gray-400">
                      価格: <span className="text-green-400 font-semibold">{game.price}</span>
                    </div>
                  )}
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

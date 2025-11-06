'use client';

import { TrendingUp } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import Card from '@/components/ui/Card';
import Loading from '@/components/ui/Loading';
import Link from 'next/link';
import Image from 'next/image';

interface TrendingGame {
  id: string;
  name: string;
  image?: string;
  platform: 'steam' | 'itch';
  currentPlayers?: number;
  peakPlayers?: number;
}

export default function TrendingPage() {
  const { data: trendingGames, isLoading } = useQuery<TrendingGame[]>({
    queryKey: ['trending-games'],
    queryFn: async () => {
      const response = await axios.get('/api/games/trending');
      return response.data;
    },
  });

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <TrendingUp className="text-primary-500" size={32} />
          <h1 className="text-4xl font-bold">
            <span className="gradient-text">トレンド</span>
          </h1>
        </div>

        <p className="text-gray-400 text-lg mb-8">
          今話題のゲームをチェックしよう
        </p>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loading size="lg" />
          </div>
        ) : trendingGames && trendingGames.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trendingGames.map((game, index) => (
              <Link
                key={`${game.platform}-${game.id}`}
                href={`/games/${game.platform}/${game.id}`}
              >
                <Card hover gradient className="p-0 overflow-hidden h-full">
                  {game.image && (
                    <div className="relative h-48 w-full">
                      <Image
                        src={game.image}
                        alt={game.name}
                        fill
                        className="object-cover"
                      />
                      <div className="absolute top-2 left-2 bg-primary-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                        #{index + 1}
                      </div>
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-white mb-2 line-clamp-2">
                      {game.name}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <div className="flex items-center gap-1">
                        <span className="text-primary-400 font-semibold">
                          {game.currentPlayers?.toLocaleString() || '0'}
                        </span>
                        <span>プレイヤー</span>
                      </div>
                      {game.peakPlayers && (
                        <div className="flex items-center gap-1">
                          <span className="text-accent-400 font-semibold">
                            {game.peakPlayers.toLocaleString()}
                          </span>
                          <span>ピーク</span>
                        </div>
                      )}
                    </div>
                    <div className="mt-3 inline-block px-2 py-1 bg-dark-700 rounded text-xs text-gray-400">
                      {game.platform === 'steam' ? 'Steam' : 'Itch.io'}
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <TrendingUp size={48} className="mx-auto mb-4 text-gray-600" />
            <p className="text-gray-400">まだトレンドのゲームはありません</p>
          </Card>
        )}
      </div>
    </div>
  );
}

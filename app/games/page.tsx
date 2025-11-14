'use client';

import { useState } from 'react';
import { Search, TrendingUp, Users } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import Loading from '@/components/ui/Loading';
import Badge from '@/components/ui/Badge';
import Image from 'next/image';
import Link from 'next/link';
import { formatNumber } from '@/lib/utils';
import { SteamClient } from '@/lib/steam-client';

interface Game {
  id: string;
  platform: 'steam';
  name: string;
  image?: string;
  currentPlayers?: number;
  price?: string;
}

export default function GamesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Debounce search
  const handleSearch = (value: string) => {
    setSearchQuery(value);
    const timer = setTimeout(() => {
      setDebouncedQuery(value);
    }, 500);
    return () => clearTimeout(timer);
  };

  // クライアント側から直接Steam APIを呼び出し
  const { data: games, isLoading } = useQuery<Game[]>({
    queryKey: ['games', debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery) return [];
      return await SteamClient.searchGames(debouncedQuery, 12);
    },
    enabled: debouncedQuery.length > 0,
  });

  // トレンドゲームは別途フェッチ（Server ComponentのTrendingPageと同じデータ）
  const POPULAR_GAME_IDS = [
    '730', '570', '440', '1172470', '1245620',
    '271590', '1938090', '252490', '578080',
  ];

  const { data: trending } = useQuery<Game[]>({
    queryKey: ['trending-games-preview'],
    queryFn: async () => {
      const games = await SteamClient.batchGetGames(POPULAR_GAME_IDS);
      return games.sort((a, b) => {
        const aPlayers = a.currentPlayers || 0;
        const bPlayers = b.currentPlayers || 0;
        return bPlayers - aPlayers;
      }).slice(0, 6);
    },
    refetchInterval: 60000, // 1分ごとに自動更新
    staleTime: 30000, // 30秒間はキャッシュを新鮮とみなす
  });

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">
            <span className="gradient-text">ゲーム検索</span>
          </h1>
          <p className="text-gray-400 text-lg">
            Steamのゲームを検索して、リアルタイムの同接数を確認しよう
          </p>
        </div>

        {/* Search */}
        <div className="mb-12">
          <Input
            icon={<Search size={20} />}
            placeholder="ゲーム名で検索..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="max-w-2xl"
          />
        </div>

        {/* Search Results */}
        {searchQuery && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">検索結果</h2>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loading size="lg" text="検索中..." />
              </div>
            ) : games && games.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {games.map((game) => (
                  <GameCard key={`${game.platform}_${game.id}`} game={game} />
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <p className="text-gray-400">検索結果が見つかりませんでした</p>
              </Card>
            )}
          </div>
        )}

        {/* Trending Games */}
        {!searchQuery && trending && trending.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="text-primary-500" size={24} />
              <h2 className="text-2xl font-bold">トレンド</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trending.map((game) => (
                <GameCard key={`${game.platform}_${game.id}`} game={game} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function GameCard({ game }: { game: Game }) {
  return (
    <Link href={`/game?platform=${game.platform}&id=${game.id}`}>
      <Card hover className="gaming-card overflow-hidden">
        {game.image && (
          <div className="relative h-48 w-full">
            <Image
              src={game.image}
              alt={game.name}
              fill
              className="object-cover"
            />
          </div>
        )}
        <div className="p-4">
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-bold text-lg line-clamp-2">{game.name}</h3>
            <Badge variant={game.platform === 'steam' ? 'primary' : 'secondary'}>
              {game.platform.toUpperCase()}
            </Badge>
          </div>
          <div className="flex items-center justify-between text-sm text-gray-400">
            {game.currentPlayers !== undefined && (
              <div className="flex items-center gap-1">
                <Users size={16} />
                <span>{formatNumber(game.currentPlayers)} プレイ中</span>
              </div>
            )}
            {game.price && (
              <span className="text-primary-400 font-medium">{game.price}</span>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}

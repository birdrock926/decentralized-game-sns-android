'use client';

import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import Image from 'next/image';
import { Users, TrendingUp, Calendar, DollarSign, Star, ExternalLink } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Loading from '@/components/ui/Loading';
import Button from '@/components/ui/Button';
import { formatNumber } from '@/lib/utils';
import { useSession } from 'next-auth/react';
import { useState } from 'react';
import CreatePostModal from '@/components/posts/CreatePostModal';
import PostsList from '@/components/posts/PostsList';
import Link from 'next/link';

interface GameDetails {
  id: string;
  platform: 'steam' | 'itch';
  name: string;
  description?: string;
  image?: string;
  currentPlayers?: number;
  peakPlayers?: number;
  price?: string;
  releaseDate?: string;
  developer?: string;
  publisher?: string;
  genres?: string[];
  storeUrl?: string;
}

export default function GameDetailsPage({ params }: { params: { platform: string; id: string } }) {
  const { data: session } = useSession();
  const [showCreatePost, setShowCreatePost] = useState(false);

  const { data: game, isLoading } = useQuery<GameDetails>({
    queryKey: ['game', params.platform, params.id],
    queryFn: async () => {
      const response = await axios.get(`/api/games/${params.platform}/${params.id}`);
      return response.data;
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" text="ゲーム情報を読み込み中..." />
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-gray-400">ゲームが見つかりませんでした</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Game Header */}
        <Card className="mb-8 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Game Image */}
            <div className="lg:col-span-1">
              {game.image && (
                <div className="relative h-64 lg:h-full w-full">
                  <Image
                    src={game.image}
                    alt={game.name}
                    fill
                    className="object-cover"
                  />
                </div>
              )}
            </div>

            {/* Game Info */}
            <div className="lg:col-span-2 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h1 className="text-4xl font-bold mb-2">{game.name}</h1>
                  <div className="flex gap-2 mb-4">
                    <Badge variant={game.platform === 'steam' ? 'primary' : 'secondary'}>
                      {game.platform.toUpperCase()}
                    </Badge>
                    {game.genres?.map((genre) => (
                      <Badge key={genre} variant="secondary">
                        {genre}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  {game.storeUrl && (
                    <a href={game.storeUrl} target="_blank" rel="noopener noreferrer">
                      <Button
                        variant="secondary"
                        leftIcon={<ExternalLink size={20} />}
                      >
                        ストアページ
                      </Button>
                    </a>
                  )}
                  <Button
                    variant="primary"
                    leftIcon={<Star size={20} />}
                    onClick={() => setShowCreatePost(true)}
                  >
                    投稿する
                  </Button>
                </div>
              </div>

              {game.description && (
                <p className="text-gray-300 mb-6">{game.description}</p>
              )}

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {game.currentPlayers !== undefined && (
                  <div className="flex items-center gap-2 p-3 bg-dark-900/50 rounded-lg">
                    <Users className="text-primary-500" size={20} />
                    <div>
                      <p className="text-sm text-gray-400">現在のプレイヤー</p>
                      <p className="font-bold">{formatNumber(game.currentPlayers)}</p>
                    </div>
                  </div>
                )}

                {game.peakPlayers !== undefined && (
                  <div className="flex items-center gap-2 p-3 bg-dark-900/50 rounded-lg">
                    <TrendingUp className="text-accent-500" size={20} />
                    <div>
                      <p className="text-sm text-gray-400">ピーク</p>
                      <p className="font-bold">{formatNumber(game.peakPlayers)}</p>
                    </div>
                  </div>
                )}

                {game.price && (
                  <div className="flex items-center gap-2 p-3 bg-dark-900/50 rounded-lg">
                    <DollarSign className="text-green-500" size={20} />
                    <div>
                      <p className="text-sm text-gray-400">価格</p>
                      <p className="font-bold">{game.price}</p>
                    </div>
                  </div>
                )}

                {game.releaseDate && (
                  <div className="flex items-center gap-2 p-3 bg-dark-900/50 rounded-lg">
                    <Calendar className="text-yellow-500" size={20} />
                    <div>
                      <p className="text-sm text-gray-400">リリース日</p>
                      <p className="font-bold text-sm">{game.releaseDate}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Developer & Publisher */}
              {(game.developer || game.publisher) && (
                <div className="mt-6 pt-6 border-t border-dark-700">
                  {game.developer && (
                    <p className="text-sm text-gray-400 mb-1">
                      開発: <span className="text-white">{game.developer}</span>
                    </p>
                  )}
                  {game.publisher && (
                    <p className="text-sm text-gray-400">
                      パブリッシャー: <span className="text-white">{game.publisher}</span>
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Posts Section */}
        <div>
          <h2 className="text-2xl font-bold mb-6">コミュニティの投稿</h2>
          <PostsList gameId={game.id} platform={game.platform} />
        </div>

        {/* Create Post Modal */}
        {showCreatePost && (
          <CreatePostModal
            game={game}
            isOpen={showCreatePost}
            onClose={() => setShowCreatePost(false)}
          />
        )}
      </div>
    </div>
  );
}

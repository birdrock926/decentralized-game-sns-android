'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import Image from 'next/image';
import { Users, TrendingUp, Calendar, DollarSign, Star, ExternalLink, ThumbsUp, ThumbsDown, Heart } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { formatNumber } from '@/lib/utils';
import CreatePostModal from '@/components/posts/CreatePostModal';
import PostsList from '@/components/posts/PostsList';
import { GameData } from '@/lib/steam-client';
import SteamReviews from '@/components/games/SteamReviews';
import ImageViewer from '@/components/ui/ImageViewer';
import { toast } from 'react-hot-toast';

interface GameDetailClientProps {
  game: GameData;
}

type ReviewTab = 'community' | 'steam';

export default function GameDetailClient({ game }: GameDetailClientProps) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [reviewTab, setReviewTab] = useState<ReviewTab>('community');
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // 投稿数を取得してデフォルトタブを決定
  const { data: posts } = useQuery<any[]>({
    queryKey: ['posts', game.id, game.platform],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('gameId', game.id);
      params.append('platform', game.platform);
      const response = await apiClient.get(`/api/posts?${params.toString()}`);
      const data = response.data;
      return Array.isArray(data) ? data : [];
    },
  });

  // ウィッシュリスト状態を確認
  const { data: wishlistItems } = useQuery<any[]>({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const response = await apiClient.get('/api/wishlist');
      const data = response.data;
      return Array.isArray(data) ? data : [];
    },
    enabled: !!session?.user,
  });

  const isInWishlist = Array.isArray(wishlistItems) && wishlistItems.some(
    (item: any) => item.gameId === game.id && item.platform === game.platform
  );

  // ウィッシュリスト追加mutation
  const addToWishlistMutation = useMutation({
    mutationFn: async () => {
      await apiClient.post('/api/wishlist', {
        gameId: game.id,
        gameName: game.name,
        gameImage: game.image,
        platform: game.platform,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      toast.success('ウィッシュリストに追加しました');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || 'ウィッシュリストへの追加に失敗しました';
      toast.error(message);
    },
  });

  // 投稿がない場合はSteamレビューをデフォルトで表示
  useEffect(() => {
    if (Array.isArray(posts) && posts.length === 0 && game.platform === 'steam') {
      setReviewTab('steam');
    }
  }, [posts, game.platform]);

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
              <div className="mb-4">
                <h1 className="text-3xl md:text-4xl font-bold mb-3">{game.name}</h1>
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge variant={game.platform === 'steam' ? 'primary' : 'secondary'}>
                    {game.platform.toUpperCase()}
                  </Badge>
                  {Array.isArray(game.genres) && game.genres.map((genre) => (
                    <Badge key={genre} variant="secondary">
                      {genre}
                    </Badge>
                  ))}
                </div>

                {/* Action Buttons - Mobile Optimized */}
                <div className="flex flex-col sm:flex-row gap-2 mt-4">
                  <Button
                    variant="primary"
                    leftIcon={<Star size={20} />}
                    onClick={() => setShowCreatePost(true)}
                    className="w-full sm:w-auto"
                  >
                    投稿する
                  </Button>
                  {game.storeUrl && (
                    <a href={game.storeUrl} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
                      <Button
                        variant="secondary"
                        leftIcon={<ExternalLink size={20} />}
                        className="w-full"
                      >
                        ストアページ
                      </Button>
                    </a>
                  )}
                  {session?.user && !isInWishlist && (
                    <Button
                      variant="secondary"
                      leftIcon={<Heart size={20} />}
                      onClick={() => addToWishlistMutation.mutate()}
                      disabled={addToWishlistMutation.isPending}
                      className="w-full sm:w-auto"
                    >
                      ウィッシュリスト
                    </Button>
                  )}
                  {isInWishlist && (
                    <Button
                      variant="secondary"
                      leftIcon={<Heart size={20} className="fill-current text-red-500" />}
                      disabled
                      className="w-full sm:w-auto"
                    >
                      追加済み
                    </Button>
                  )}
                </div>
              </div>

              {game.description && (
                <p className="text-gray-300 mb-6">{game.description}</p>
              )}

              {/* Reviews */}
              {game.reviews && (
                <div className="mb-6 p-4 bg-dark-900/50 rounded-lg border border-dark-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-bold">ユーザーレビュー</h3>
                        <Badge variant="primary">{game.reviews.scoreDescription}</Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        <div className="flex items-center gap-1">
                          <ThumbsUp size={16} className="text-green-500" />
                          <span>{formatNumber(game.reviews.totalPositive)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <ThumbsDown size={16} className="text-red-500" />
                          <span>{formatNumber(game.reviews.totalNegative)}</span>
                        </div>
                        <span>総レビュー数: {formatNumber(game.reviews.totalReviews)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-primary-400">
                        {game.reviews.positivePercentage}%
                      </div>
                      <div className="text-xs text-gray-500">肯定的</div>
                    </div>
                  </div>
                </div>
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

        {/* Screenshots & Videos Section */}
        {((Array.isArray(game.screenshots) && game.screenshots.length > 0) ||
          (Array.isArray(game.videos) && game.videos.length > 0)) && (
            <Card className="mb-8">
              <h2 className="text-2xl font-bold mb-4 px-6 pt-6">メディア</h2>

              {/* Videos */}
              {Array.isArray(game.videos) && game.videos.length > 0 && (
                <div className="mb-6 px-6">
                  <h3 className="text-lg font-semibold mb-3">動画</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {game.videos.slice(0, 4).map((video) => (
                      <div key={video.id} className="relative group rounded-lg overflow-hidden bg-dark-900">
                        <video
                          poster={video.thumbnail}
                          controls
                          preload="metadata"
                          className="w-full aspect-video object-cover"
                        >
                          {video.webm && <source src={video.webm} type="video/webm" />}
                          {video.mp4 && <source src={video.mp4} type="video/mp4" />}
                          お使いのブラウザは動画タグをサポートしていません。
                        </video>
                        {video.name && (
                          <p className="text-sm text-gray-400 mt-2 px-2">{video.name}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Screenshots */}
              {Array.isArray(game.screenshots) && game.screenshots.length > 0 && (
                <div className="px-6 pb-6">
                  <h3 className="text-lg font-semibold mb-3">スクリーンショット</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {game.screenshots.slice(0, 8).map((screenshot, index) => (
                      <button
                        key={screenshot.id}
                        onClick={() => {
                          setSelectedImageIndex(index);
                          setShowImageViewer(true);
                        }}
                        className="relative group rounded-lg overflow-hidden aspect-video block"
                      >
                        <Image
                          src={screenshot.thumbnail}
                          alt={`${game.name} screenshot`}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200 flex items-center justify-center">
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                              <svg
                                className="w-6 h-6 text-white"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
                                />
                              </svg>
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}

        {/* Reviews Section with Tabs */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">レビュー</h2>
            <div className="flex gap-2">
              <Button
                variant={reviewTab === 'community' ? 'primary' : 'secondary'}
                onClick={() => setReviewTab('community')}
              >
                コミュニティの投稿
              </Button>
              {game.platform === 'steam' && (
                <Button
                  variant={reviewTab === 'steam' ? 'primary' : 'secondary'}
                  onClick={() => setReviewTab('steam')}
                >
                  Steamストアレビュー
                </Button>
              )}
            </div>
          </div>

          {reviewTab === 'community' ? (
            <PostsList gameId={game.id} platform={game.platform} />
          ) : (
            <SteamReviews gameId={game.id} platform={game.platform} />
          )}
        </div>

        {/* Create Post Modal */}
        {showCreatePost && (
          <CreatePostModal
            game={game}
            isOpen={showCreatePost}
            onClose={() => setShowCreatePost(false)}
          />
        )}

        {/* Image Viewer */}
        {Array.isArray(game.screenshots) && game.screenshots.length > 0 && (
          <ImageViewer
            images={game.screenshots}
            initialIndex={selectedImageIndex}
            isOpen={showImageViewer}
            onClose={() => setShowImageViewer(false)}
          />
        )}
      </div>
    </div>
  );
}

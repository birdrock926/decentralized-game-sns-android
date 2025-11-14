'use client';

import { useSession } from 'next-auth/react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import Link from 'next/link';
import Image from 'next/image';
import { Star, Trash2, TrendingDown, TrendingUp, Crown, Lock } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Loading from '@/components/ui/Loading';
import { toast } from 'react-hot-toast';
import { isNative } from '@/lib/platform';

interface WishlistItem {
  id: string;
  gameId: string;
  gameName: string;
  gameImage?: string;
  platform: string;
  addedPrice?: string;
  currentPrice?: string;
  targetPrice?: string;
  notifyOnSale: boolean;
  createdAt: string;
}

export default function WishlistPage() {
  const native = isNative();
  const { data: sessionData } = useSession();
  const session = native ? null : sessionData;
  const queryClient = useQueryClient();

  const { data: wishlistItems, isLoading } = useQuery<WishlistItem[]>({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const response = await apiClient.get('/api/wishlist');
      return response.data;
    },
    enabled: !!session?.user,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/api/wishlist/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      toast.success('ウィッシュリストから削除しました');
    },
    onError: () => {
      toast.error('削除に失敗しました');
    },
  });

  const handleDelete = (id: string, gameName: string) => {
    if (confirm(`「${gameName}」をウィッシュリストから削除しますか？`)) {
      deleteMutation.mutate(id);
    }
  };

  // 価格変動を計算
  const getPriceChange = (addedPrice?: string, currentPrice?: string) => {
    if (!addedPrice || !currentPrice) return null;

    const added = parseFloat(addedPrice.replace(/[^0-9.]/g, ''));
    const current = parseFloat(currentPrice.replace(/[^0-9.]/g, ''));

    if (isNaN(added) || isNaN(current)) return null;

    const change = ((current - added) / added) * 100;
    return {
      percent: change.toFixed(1),
      isIncrease: change > 0,
      isDecrease: change < 0,
    };
  };

  if (!session) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <Card className="p-12 text-center">
            <Lock className="mx-auto text-gray-500 mb-4" size={48} />
            <h2 className="text-2xl font-bold mb-2">ログインが必要です</h2>
            <p className="text-gray-400 mb-6">
              ウィッシュリスト機能を利用するにはログインしてください
            </p>
            <Link href="/auth/signin">
              <Button variant="primary">ログイン</Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  if (!session.user.isPremium) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <Card className="p-12 text-center">
            <Crown className="mx-auto text-yellow-500 mb-4" size={48} />
            <h2 className="text-2xl font-bold mb-2">プレミアム限定機能</h2>
            <p className="text-gray-400 mb-6">
              ウィッシュリスト機能はプレミアムユーザー限定です。<br />
              プレミアムプランに登録すると、お気に入りのゲームを追跡できます。
            </p>
            <Link href="/settings">
              <Button variant="primary" leftIcon={<Crown size={18} />}>
                プレミアムプランを見る
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center py-12">
            <Loading size="lg" text="ウィッシュリストを読み込み中..." />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Star className="text-yellow-500" size={32} />
            <h1 className="text-4xl font-bold">
              <span className="gradient-text">ウィッシュリスト</span>
            </h1>
            <Badge variant="primary" className="flex items-center gap-1">
              <Crown size={14} />
              Premium
            </Badge>
          </div>
          <div className="text-gray-400">
            {wishlistItems?.length || 0} 件
          </div>
        </div>

        {/* Wishlist Items */}
        {!wishlistItems || wishlistItems.length === 0 ? (
          <Card className="p-12 text-center">
            <Star className="mx-auto text-gray-500 mb-4" size={48} />
            <p className="text-gray-400 mb-4">ウィッシュリストは空です</p>
            <p className="text-sm text-gray-500">
              ゲーム詳細ページから気になるゲームを追加してみましょう
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.map((item) => {
              const priceChange = getPriceChange(item.addedPrice, item.currentPrice);

              return (
                <Card key={item.id} hover className="overflow-hidden">
                  <Link href={`/game?platform=${item.platform}&id=${item.gameId}`}>
                    {/* Game Image */}
                    {item.gameImage && (
                      <div className="relative h-40 w-full bg-dark-900">
                        <Image
                          src={item.gameImage}
                          alt={item.gameName}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                  </Link>

                  <div className="p-4">
                    {/* Game Name */}
                    <Link href={`/game?platform=${item.platform}&id=${item.gameId}`}>
                      <h3 className="text-lg font-bold mb-2 line-clamp-2 hover:text-primary-400 transition-colors">
                        {item.gameName}
                      </h3>
                    </Link>

                    {/* Price Info */}
                    <div className="space-y-2 mb-4">
                      {item.currentPrice && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-400">現在価格</span>
                          <span className="font-bold text-lg">{item.currentPrice}</span>
                        </div>
                      )}

                      {item.addedPrice && (
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">追加時</span>
                          <span className="text-sm text-gray-400">{item.addedPrice}</span>
                        </div>
                      )}

                      {priceChange && (
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">変動</span>
                          <div className={`flex items-center gap-1 text-sm font-semibold ${
                            priceChange.isDecrease ? 'text-green-500' :
                            priceChange.isIncrease ? 'text-red-500' :
                            'text-gray-400'
                          }`}>
                            {priceChange.isDecrease ? (
                              <TrendingDown size={14} />
                            ) : priceChange.isIncrease ? (
                              <TrendingUp size={14} />
                            ) : null}
                            {priceChange.isDecrease ? '' : '+'}{priceChange.percent}%
                          </div>
                        </div>
                      )}

                      {item.targetPrice && (
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">目標価格</span>
                          <span className="text-sm text-primary-400">{item.targetPrice}</span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-4 border-t border-dark-700">
                      <Badge variant={item.platform === 'steam' ? 'primary' : 'secondary'}>
                        {item.platform.toUpperCase()}
                      </Badge>
                      {item.notifyOnSale && (
                        <Badge variant="secondary" className="text-xs">
                          通知ON
                        </Badge>
                      )}
                      <div className="flex-1" />
                      <button
                        onClick={() => handleDelete(item.id, item.gameName)}
                        className="p-2 text-red-500 hover:bg-red-500/10 rounded transition-colors"
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

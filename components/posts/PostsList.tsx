'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import PostCard from './PostCard';
import Loading from '@/components/ui/Loading';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { RefreshCw } from 'lucide-react';

interface Post {
  id: string;
  userId: string;
  gameId: string;
  gameName: string;
  gameImage?: string;
  platform: string;
  title: string;
  content: string;
  rating?: number;
  createdAt: string;
  user: {
    id: string;
    name?: string;
    image?: string;
  };
  _count: {
    likes: number;
  };
  isLiked?: boolean;
}

interface PostsListProps {
  gameId?: string;
  platform?: string;
  userId?: string;
}

export default function PostsList({ gameId, platform, userId }: PostsListProps) {
  const queryClient = useQueryClient();
  const { data: posts, isLoading, refetch, isFetching } = useQuery<Post[]>({
    queryKey: ['posts', gameId, platform, userId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (gameId) params.append('gameId', gameId);
      if (platform) params.append('platform', platform);
      if (userId) params.append('userId', userId);

      const response = await apiClient.get(`/api/posts?${params.toString()}`);
      const data = response.data;
      return Array.isArray(data) ? data : [];
    },
  });

  const handleRefresh = async () => {
    await refetch();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loading size="lg" text="投稿を読み込み中..." />
      </div>
    );
  }

  if (!Array.isArray(posts) || posts.length === 0) {
    return (
      <Card className="p-12 text-center">
        <p className="text-gray-400">まだ投稿がありません</p>
        <p className="text-sm text-gray-500 mt-2 mb-4">最初の投稿者になりましょう！</p>
        <Button
          variant="secondary"
          leftIcon={<RefreshCw size={18} className={isFetching ? 'animate-spin' : ''} />}
          onClick={handleRefresh}
          disabled={isFetching}
          size="sm"
        >
          {isFetching ? '更新中...' : '投稿を更新'}
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-gray-400">{posts.length}件の投稿</p>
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
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}

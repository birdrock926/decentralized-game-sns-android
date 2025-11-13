'use client';

import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import PostCard from '@/components/posts/PostCard';
import Loading from '@/components/ui/Loading';
import Card from '@/components/ui/Card';

// 静的エクスポート用: 空の配列を返してクライアントサイドで動的に解決
export function generateStaticParams() {
  return [];
}

export const dynamicParams = true;

export default function PostDetailPage({ params }: { params: { id: string } }) {
  const { data: post, isLoading } = useQuery({
    queryKey: ['post', params.id],
    queryFn: async () => {
      const response = await apiClient.get(`/api/posts/${params.id}`);
      return response.data;
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" text="投稿を読み込み中..." />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-gray-400">投稿が見つかりませんでした</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <PostCard post={post} />
      </div>
    </div>
  );
}

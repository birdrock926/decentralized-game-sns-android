'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import apiClient from '@/lib/api-client';
import TagPageClient from './TagPageClient';
import Loading from '@/components/ui/Loading';
import Card from '@/components/ui/Card';
import Link from 'next/link';
import Button from '@/components/ui/Button';



interface Tag {
  id: string;
  name: string;
  slug: string;
  count: number;
}

interface Post {
  id: string;
  title: string;
  content: string;
  rating: number | null;
  gameId: string;
  gameName: string;
  gameImage: string | null;
  platform: string;
  createdAt: Date;
  isAnonymous: boolean;
  anonymousName: string | null;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  } | null;
  tags?: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
  _count: {
    likes: number;
  };
  isLiked?: boolean;
}

export default function TagPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [tag, setTag] = useState<Tag | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // タグ情報を取得
        const tagResponse = await apiClient.get(`/api/tags?slug=${slug}`);
        const tagData = tagResponse.data.find((t: Tag) => t.slug === slug);

        if (!tagData) {
          setTag(null);
          setIsLoading(false);
          return;
        }

        setTag(tagData);

        // タグの投稿を取得
        const postsResponse = await apiClient.get(`/api/posts?tag=${slug}`);
        setPosts(postsResponse.data);
      } catch (error) {
        console.error('Error fetching tag data:', error);
        setTag(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" text="タグを読み込み中..." />
      </div>
    );
  }

  if (!tag) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-gray-400">タグが見つかりませんでした</p>
          <Link href="/" className="mt-4 inline-block">
            <Button>ホームに戻る</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return <TagPageClient tag={tag} initialPosts={posts} />;
}

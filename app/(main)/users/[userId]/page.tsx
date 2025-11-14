'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import apiClient from '@/lib/api-client';
import UserProfileClient from './UserProfileClient';
import Loading from '@/components/ui/Loading';
import Card from '@/components/ui/Card';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import { isNative } from '@/lib/platform';



interface User {
  id: string;
  name: string | null;
  image: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  createdAt: Date;
  postsCount: number;
  followersCount: number;
  followingCount: number;
  isFollowing: boolean;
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

export default function UserPage() {
  const params = useParams();
  const native = isNative();
  const { data: sessionData } = useSession();
  const session = native ? null : sessionData;
  const userId = params.userId as string;
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // ユーザー情報を取得
        const userResponse = await apiClient.get(`/api/users/${userId}`);
        setUser(userResponse.data);

        // ユーザーの投稿を取得
        const postsResponse = await apiClient.get(`/api/posts?userId=${userId}`);
        setPosts(postsResponse.data);
      } catch (error) {
        console.error('Error fetching user data:', error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" text="プロフィールを読み込み中..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-gray-400">ユーザーが見つかりませんでした</p>
          <Link href="/" className="mt-4 inline-block">
            <Button>ホームに戻る</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const isOwnProfile = session?.user?.id === userId;

  return (
    <UserProfileClient
      user={user as any}
      initialPosts={posts as any}
      isOwnProfile={isOwnProfile}
    />
  );
}

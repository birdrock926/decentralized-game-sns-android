'use client';

import { Hash } from 'lucide-react';
import PostCard from '@/components/posts/PostCard';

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

interface TagPageClientProps {
  tag: Tag;
  initialPosts: Post[];
}

export default function TagPageClient({ tag, initialPosts }: TagPageClientProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-dark-900 via-dark-800 to-dark-900">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Tag Header */}
        <div className="bg-dark-800/50 backdrop-blur-sm border border-dark-700 rounded-2xl p-8 mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <Hash size={32} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">#{tag.name}</h1>
              <p className="text-gray-400 mt-1">{tag.count}件の投稿</p>
            </div>
          </div>
        </div>

        {/* Posts */}
        <div className="space-y-6">
          {initialPosts.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              このタグの投稿はまだありません
            </div>
          ) : (
            <div className="space-y-4">
              {initialPosts.map((post) => (
                <PostCard key={post.id} post={post as any} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

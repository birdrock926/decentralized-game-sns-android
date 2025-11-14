'use client';

import { Star, TrendingUp } from 'lucide-react';
import PostsList from '@/components/posts/PostsList';

export default function PostsPage() {
  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Star className="text-primary-500" size={32} />
          <h1 className="text-4xl font-bold">
            <span className="gradient-text">投稿一覧</span>
          </h1>
        </div>

        <p className="text-gray-400 text-lg mb-8">
          コミュニティからのゲーム推薦をチェックしよう
        </p>

        <PostsList />
      </div>
    </div>
  );
}

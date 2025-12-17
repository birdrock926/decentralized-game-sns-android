'use client';

import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import Link from 'next/link';
import { Hash } from 'lucide-react';

interface Tag {
  id: string;
  name: string;
  slug: string;
  count: number;
}

interface PopularTagsProps {
  limit?: number;
}

export default function PopularTags({ limit = 20 }: PopularTagsProps) {
  const { data: tags, isLoading } = useQuery<Tag[]>({
    queryKey: ['tags', 'popular', limit],
    queryFn: async () => {
      const response = await apiClient.get(`/api/tags?sortBy=popular&limit=${limit}`);
      const data = response.data;
      return Array.isArray(data) ? data : [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  if (isLoading) {
    return (
      <div className="bg-dark-800/50 backdrop-blur-sm border border-dark-700 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Hash size={20} className="text-primary-500" />
          人気のタグ
        </h2>
        <div className="animate-pulse space-y-2">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="h-8 bg-dark-700 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!Array.isArray(tags) || tags.length === 0) {
    return null;
  }

  return (
    <div className="bg-dark-800/50 backdrop-blur-sm border border-dark-700 rounded-xl p-6">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <Hash size={20} className="text-primary-500" />
        人気のタグ
      </h2>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <Link
            key={tag.id}
            href={`/tags/${tag.slug}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-dark-700/50 hover:bg-primary-500/20 border border-dark-600 hover:border-primary-500/50 rounded-lg text-gray-300 hover:text-primary-400 transition-all duration-200 text-sm"
          >
            <span className="font-medium">#{tag.name}</span>
            <span className="text-xs text-gray-500">{tag.count}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

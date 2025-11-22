'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { Calendar, MapPin, Link as LinkIcon, Edit } from 'lucide-react';
import Button from '@/components/ui/Button';
import PostCard from '@/components/posts/PostCard';
import EditProfileModal from './EditProfileModal';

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
  steamProfileUrl?: string | null;
  showSteamProfile?: boolean;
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
}

interface UserProfileClientProps {
  user: User;
  initialPosts: Post[];
  isOwnProfile: boolean;
}

export default function UserProfileClient({
  user,
  initialPosts,
  isOwnProfile,
}: UserProfileClientProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const followMutation = useMutation({
    mutationFn: async () => {
      if (user.isFollowing) {
        await apiClient.delete(`/api/users/${user.id}/follow`);
      } else {
        await apiClient.post(`/api/users/${user.id}/follow`);
      }
    },
    onSuccess: () => {
      toast.success(user.isFollowing ? 'フォロー解除しました' : 'フォローしました');
      queryClient.invalidateQueries({ queryKey: ['user', user.id] });
      router.refresh();
    },
    onError: () => {
      toast.error('エラーが発生しました');
    },
  });

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-dark-900 via-dark-800 to-dark-900">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Profile Header */}
        <div className="bg-dark-800/50 backdrop-blur-sm border border-dark-700 rounded-2xl p-8 mb-8">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Avatar */}
            <div className="flex-shrink-0">
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name || 'User'}
                  width={128}
                  height={128}
                  className="rounded-full"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-4xl font-bold text-white">
                  {user.name?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
            </div>

            {/* User Info */}
            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-white mb-2">
                    {user.name || 'Unknown User'}
                  </h1>
                  {user.bio && (
                    <p className="text-gray-400 mb-4">{user.bio}</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  {isOwnProfile ? (
                    <Button
                      variant="secondary"
                      onClick={() => setIsEditModalOpen(true)}
                      leftIcon={<Edit size={18} />}
                    >
                      プロフィール編集
                    </Button>
                  ) : (
                    <Button
                      variant={user.isFollowing ? 'secondary' : 'primary'}
                      onClick={() => followMutation.mutate()}
                      isLoading={followMutation.isPending}
                    >
                      {user.isFollowing ? 'フォロー中' : 'フォロー'}
                    </Button>
                  )}
                </div>
              </div>

              {/* Meta Info */}
              <div className="flex flex-wrap gap-4 text-sm text-gray-400 mb-4">
                {user.location && (
                  <div className="flex items-center gap-1.5">
                    <MapPin size={16} />
                    {user.location}
                  </div>
                )}
                {user.showSteamProfile && user.steamProfileUrl && (
                  <a
                    href={user.steamProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 hover:text-primary-400 transition-colors"
                  >
                    <LinkIcon size={16} />
                    Steam Profile
                  </a>
                )}
                {user.website && (
                  <a
                    href={user.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 hover:text-primary-400 transition-colors"
                  >
                    <LinkIcon size={16} />
                    {new URL(user.website).hostname}
                  </a>
                )}
                <div className="flex items-center gap-1.5">
                  <Calendar size={16} />
                  {formatDate(user.createdAt)}に参加
                </div>
              </div>

              {/* Stats */}
              <div className="flex gap-6 text-sm">
                <div>
                  <span className="font-semibold text-white">{user.postsCount}</span>
                  <span className="text-gray-400 ml-1">投稿</span>
                </div>
                <div>
                  <span className="font-semibold text-white">{user.followersCount}</span>
                  <span className="text-gray-400 ml-1">フォロワー</span>
                </div>
                <div>
                  <span className="font-semibold text-white">{user.followingCount}</span>
                  <span className="text-gray-400 ml-1">フォロー中</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Posts */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-white">投稿</h2>

          {initialPosts.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              まだ投稿がありません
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

      {/* Edit Profile Modal */}
      {isOwnProfile && (
        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          user={user}
        />
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import toast from 'react-hot-toast';
import { Heart, Flag, Share2, Star, MoreVertical, Trash2, Crown, Edit } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';
import Card from '@/components/ui/Card';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import ReportModal from './ReportModal';
import ShareModal from './ShareModal';
import EditPostModal from './EditPostModal';
import Image from 'next/image';
import Link from 'next/link';

interface PostCardProps {
  post: {
    id: string;
    userId: string | null;
    gameId: string;
    gameName: string;
    gameImage?: string;
    platform: string;
    title: string;
    content: string;
    rating?: number;
    isAnonymous?: boolean;
    anonymousName?: string | null;
    createdAt: string;
    user?: {
      id: string;
      name?: string;
      image?: string;
      isPremium?: boolean;
      reviewColor?: string | null;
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
  };
}

export default function PostCard({ post }: PostCardProps) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [showMenu, setShowMenu] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [likesCount, setLikesCount] = useState(post._count.likes);

  const likeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiClient.post(`/api/posts/${post.id}/like`);
      return response.data;
    },
    onMutate: async () => {
      setIsLiked(!isLiked);
      setLikesCount(isLiked ? likesCount - 1 : likesCount + 1);
    },
    onError: () => {
      setIsLiked(!isLiked);
      setLikesCount(isLiked ? likesCount + 1 : likesCount - 1);
      toast.error('いいねに失敗しました');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiClient.delete(`/api/posts/${post.id}`);
    },
    onSuccess: () => {
      toast.success('投稿を削除しました');
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
    onError: () => {
      toast.error('投稿の削除に失敗しました');
    },
  });

  const isOwner = session?.user?.id === post.userId;
  const isAnonymous = post.isAnonymous || !post.user;
  const displayName = isAnonymous
    ? (post.anonymousName || '匿名')
    : (post.user?.name || '名無し');
  const displayImage = isAnonymous ? undefined : post.user?.image;
  const isPremium = !isAnonymous && post.user?.isPremium;
  const reviewColor = isPremium ? post.user?.reviewColor : null;

  return (
    <>
      <div
        className="rounded-xl"
        style={reviewColor ? { borderLeft: `4px solid ${reviewColor}` } : undefined}
      >
        <Card className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <Avatar
              src={displayImage}
              alt={displayName}
              size="md"
            />
            <div>
              <div className="flex items-center gap-2">
                <p className="font-medium text-white">{displayName}</p>
                {isAnonymous && (
                  <Badge variant="secondary" size="sm">匿名</Badge>
                )}
                {isPremium && (
                  <Badge variant="primary" size="sm" className="flex items-center gap-1 bg-yellow-500/20 text-yellow-500 border border-yellow-500/30">
                    <Crown size={12} />
                    プレミアム
                  </Badge>
                )}
              </div>
              <p className="text-sm text-gray-400">
                {formatDistanceToNow(new Date(post.createdAt), {
                  addSuffix: true,
                  locale: ja,
                })}
              </p>
            </div>
          </div>

          {session && (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <MoreVertical size={20} />
              </button>

              <AnimatePresence>
                {showMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-48 glass rounded-lg shadow-xl border border-dark-700 overflow-hidden z-10"
                  >
                    {isOwner ? (
                      <>
                        <button
                          onClick={() => {
                            setShowEditModal(true);
                            setShowMenu(false);
                          }}
                          className="flex items-center gap-2 w-full px-4 py-2 text-primary-400 hover:bg-dark-700 transition-colors"
                        >
                          <Edit size={18} />
                          <span>編集</span>
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('本当にこの投稿を削除しますか？')) {
                              deleteMutation.mutate();
                            }
                            setShowMenu(false);
                          }}
                          className="flex items-center gap-2 w-full px-4 py-2 text-red-400 hover:bg-dark-700 transition-colors"
                        >
                          <Trash2 size={18} />
                          <span>削除</span>
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          setShowReportModal(true);
                          setShowMenu(false);
                        }}
                        className="flex items-center gap-2 w-full px-4 py-2 text-red-400 hover:bg-dark-700 transition-colors"
                      >
                        <Flag size={18} />
                        <span>通報</span>
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Game Info */}
        <Link href={`/game?platform=${post.platform}&id=${post.gameId}`}>
          <div className="flex items-center gap-3 mb-4 p-3 bg-dark-900/50 rounded-lg hover:bg-dark-900/70 transition-colors">
            {post.gameImage && (
              <div className="relative w-16 h-16 rounded overflow-hidden">
                <Image
                  src={post.gameImage}
                  alt={post.gameName}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <div>
              <p className="font-medium text-white">{post.gameName}</p>
              <Badge variant={post.platform === 'steam' ? 'primary' : 'secondary'} size="sm">
                {post.platform.toUpperCase()}
              </Badge>
            </div>
          </div>
        </Link>

        {/* Post Content */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-xl font-bold">{post.title}</h3>
            {post.rating && (
              <div className="flex items-center gap-1">
                {[...Array(post.rating)].map((_, i) => (
                  <Star key={i} size={16} className="fill-yellow-500 text-yellow-500" />
                ))}
              </div>
            )}
          </div>
          <p className="text-gray-300 whitespace-pre-wrap">{post.content}</p>
        </div>

        {/* Tags */}
        {Array.isArray(post.tags) && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {post.tags.map((tag) => (
              <Link key={tag.id} href={`/tags/${tag.slug}`}>
                <Badge
                  variant="secondary"
                  size="sm"
                  className="hover:bg-primary-500/20 transition-colors cursor-pointer"
                >
                  #{tag.name}
                </Badge>
              </Link>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-4 pt-4 border-t border-dark-700">
          <button
            onClick={() => session && likeMutation.mutate()}
            disabled={!session}
            className={`flex items-center gap-2 transition-colors ${
              isLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
            } ${!session ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <Heart size={20} className={isLiked ? 'fill-red-500' : ''} />
            <span>{likesCount}</span>
          </button>

          <button
            onClick={() => setShowShareModal(true)}
            className="flex items-center gap-2 text-gray-400 hover:text-primary-500 transition-colors"
          >
            <Share2 size={20} />
            <span>共有</span>
          </button>
        </div>
      </Card>
      </div>

      {showReportModal && (
        <ReportModal
          postId={post.id}
          isOpen={showReportModal}
          onClose={() => setShowReportModal(false)}
        />
      )}

      {showShareModal && (
        <ShareModal
          post={post}
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
        />
      )}

      {showEditModal && (
        <EditPostModal
          post={post}
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  );
}

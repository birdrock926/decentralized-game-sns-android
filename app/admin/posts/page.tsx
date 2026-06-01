'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import toast from 'react-hot-toast';
import { FileText, Trash2, RotateCcw, Search, Filter, ChevronLeft, ChevronRight, Copy } from 'lucide-react';
import Card from '@/components/ui/Card';
import Loading from '@/components/ui/Loading';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import Input from '@/components/ui/Input';
import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';

interface Post {
  id: string;
  title: string;
  content: string;
  gameName: string;
  gameImage?: string;
  platform: string;
  rating?: number;
  isDeleted: boolean;
  isAnonymous: boolean;
  anonymousName?: string;
  deletedAt?: string;
  deletedBy?: string;
  createdAt: string;
  user?: {
    id: string;
    name?: string;
    email?: string;
    image?: string;
    isBanned: boolean;
  };
  _count: {
    likes: number;
    reports: number;
  };
}

interface PostsResponse {
  posts: Post[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export default function AdminPostsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'deleted'>('all');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    } else if (session?.user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [session, status, router]);

  const { data, isLoading } = useQuery<PostsResponse>({
    queryKey: ['admin-posts', searchQuery, statusFilter, page],
    queryFn: async () => {
      const response = await apiClient.get(
        `/api/admin/posts?q=${searchQuery}&status=${statusFilter}&page=${page}&limit=20`
      );
      return response.data;
    },
    enabled: session?.user?.role === 'ADMIN',
  });

  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      await apiClient.delete(`/api/admin/posts/${postId}`);
    },
    onSuccess: () => {
      toast.success('投稿を削除しました');
      queryClient.invalidateQueries({ queryKey: ['admin-posts'] });
    },
    onError: () => {
      toast.error('削除に失敗しました');
    },
  });

  const restorePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      await apiClient.patch(`/api/admin/posts/${postId}`, { action: 'restore' });
    },
    onSuccess: () => {
      toast.success('投稿を復元しました');
      queryClient.invalidateQueries({ queryKey: ['admin-posts'] });
    },
    onError: () => {
      toast.error('復元に失敗しました');
    },
  });

  if (status === 'loading' || !session || session.user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  const posts = data?.posts || [];
  const pagination = data?.pagination;

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <FileText className="text-primary-500" size={32} />
          <h1 className="text-4xl font-bold">投稿管理</h1>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <Input
            icon={<Search size={20} />}
            placeholder="タイトル・内容・ゲーム名で検索..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="flex-1 max-w-md"
          />

          <div className="flex items-center gap-2">
            <Filter size={20} className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | 'active' | 'deleted');
                setPage(1);
              }}
              className="bg-dark-800 border border-dark-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">すべて</option>
              <option value="active">アクティブ</option>
              <option value="deleted">削除済み</option>
            </select>
          </div>
        </div>

        {/* Stats */}
        {pagination && (
          <div className="mb-4 text-sm text-gray-400">
            全{pagination.total}件中 {(pagination.page - 1) * pagination.limit + 1}-
            {Math.min(pagination.page * pagination.limit, pagination.total)}件を表示
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loading size="lg" />
          </div>
        ) : posts.length > 0 ? (
          <>
            <div className="space-y-4">
              {posts.map((post) => (
                <Card key={post.id} className={`p-6 ${post.isDeleted ? 'opacity-60' : ''}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <h3 className="font-bold text-lg">{post.title}</h3>
                        <Badge variant="secondary">{post.platform}</Badge>
                        {post.isDeleted && <Badge variant="danger">削除済み</Badge>}
                        {post.isAnonymous && <Badge variant="warning">匿名</Badge>}
                        {post._count.reports > 0 && (
                          <Badge variant="danger">{post._count.reports}件の通報</Badge>
                        )}
                      </div>

                      <p className="text-sm text-gray-400 mb-2">
                        ゲーム: {post.gameName}
                      </p>

                      {/* Post ID */}
                      <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
                        <span>投稿ID:</span>
                        <code className="font-mono bg-dark-800 px-1 rounded">{post.id}</code>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(post.id);
                            toast.success('投稿IDをコピーしました');
                          }}
                          className="p-1 hover:bg-dark-700 rounded"
                          title="IDをコピー"
                        >
                          <Copy size={12} />
                        </button>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-gray-400 mb-3">
                        {post.user ? (
                          <div className="flex items-center gap-2">
                            <Avatar src={post.user.image} alt={post.user.name || 'User'} size="sm" />
                            <div className="flex flex-col">
                              <span>
                                {post.user.name || 'Unknown'}
                                {post.user.isBanned && (
                                  <Badge variant="danger" className="ml-2">BAN</Badge>
                                )}
                              </span>
                              <span className="text-xs text-gray-500 font-mono">{post.user.id}</span>
                            </div>
                          </div>
                        ) : (
                          <span>{post.anonymousName || '匿名ユーザー'}</span>
                        )}
                        <span>|</span>
                        <span>
                          {formatDistanceToNow(new Date(post.createdAt), {
                            addSuffix: true,
                            locale: ja,
                          })}
                        </span>
                        <span>|</span>
                        <span>{post._count.likes} いいね</span>
                      </div>

                      <p className="text-sm text-gray-300 line-clamp-2 mb-3">{post.content}</p>

                      {post.isDeleted && post.deletedAt && (
                        <p className="text-xs text-red-400">
                          削除日時: {new Date(post.deletedAt).toLocaleString('ja-JP')}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 ml-4">
                      {post.isDeleted ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={<RotateCcw size={16} />}
                          onClick={() => {
                            if (confirm('この投稿を復元しますか？')) {
                              restorePostMutation.mutate(post.id);
                            }
                          }}
                        >
                          復元
                        </Button>
                      ) : (
                        <Button
                          variant="danger"
                          size="sm"
                          leftIcon={<Trash2 size={16} />}
                          onClick={() => {
                            if (confirm('この投稿を削除しますか？')) {
                              deletePostMutation.mutate(post.id);
                            }
                          }}
                        >
                          削除
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-8">
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<ChevronLeft size={16} />}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  前へ
                </Button>

                <span className="text-gray-400">
                  {page} / {pagination.totalPages}
                </span>

                <Button
                  variant="ghost"
                  size="sm"
                  rightIcon={<ChevronRight size={16} />}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={page === pagination.totalPages}
                >
                  次へ
                </Button>
              </div>
            )}
          </>
        ) : (
          <Card className="p-12 text-center">
            <FileText size={48} className="mx-auto mb-4 text-gray-500" />
            <p className="text-gray-400">投稿が見つかりません</p>
          </Card>
        )}
      </div>
    </div>
  );
}

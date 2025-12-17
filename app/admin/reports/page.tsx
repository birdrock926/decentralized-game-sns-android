'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import toast from 'react-hot-toast';
import { Flag, Check, X, Eye, Copy } from 'lucide-react';
import Card from '@/components/ui/Card';
import Loading from '@/components/ui/Loading';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';

interface Report {
  id: string;
  targetType: 'POST' | 'PROFILE';
  reason: string;
  details?: string;
  status: string;
  createdAt: string;
  user: {
    id: string;
    name?: string;
    email?: string;
  };
  post?: {
    id: string;
    title: string;
    user: {
      id: string;
      name?: string;
      email?: string;
    };
  } | null;
  reportedUser?: {
    id: string;
    name?: string;
    email?: string;
  } | null;
}

export default function AdminReportsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    } else if (session?.user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [session, status, router]);

  const { data: reports, isLoading } = useQuery<Report[]>({
    queryKey: ['admin-reports'],
    queryFn: async () => {
      const response = await apiClient.get('/api/admin/reports');
      return response.data;
    },
    enabled: session?.user?.role === 'ADMIN',
  });

  const updateReportMutation = useMutation({
    mutationFn: async ({ reportId, status, resolution }: { reportId: string; status: string; resolution?: string }) => {
      await apiClient.patch(`/api/admin/reports/${reportId}`, { status, resolution });
    },
    onSuccess: () => {
      toast.success('通報を更新しました');
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
    },
    onError: () => {
      toast.error('更新に失敗しました');
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      await apiClient.delete(`/api/posts/${postId}`);
    },
    onSuccess: () => {
      toast.success('投稿を削除しました');
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
    },
    onError: () => {
      toast.error('削除に失敗しました');
    },
  });

  if (status === 'loading' || !session || session.user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Flag className="text-red-500" size={32} />
          <h1 className="text-4xl font-bold">通報管理</h1>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loading size="lg" />
          </div>
        ) : reports && reports.length > 0 ? (
          <div className="space-y-4">
            {reports.map((report) => (
              (() => {
                const isPostReport = report.targetType === 'POST';
                const targetOwner = isPostReport ? report.post?.user : report.reportedUser;
                const targetTitle = isPostReport
                  ? report.post?.title ?? '削除済みの投稿'
                  : `${report.reportedUser?.name || report.reportedUser?.email || '不明なユーザー'}のプロフィール`;
                const targetId = isPostReport ? report.post?.id : report.reportedUser?.id;

                return (
                  <Card key={report.id} className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <h3 className="font-bold text-lg">{targetTitle}</h3>
                          <Badge variant="secondary">{isPostReport ? '投稿' : 'プロフィール'}</Badge>
                          <Badge
                            variant={
                              report.status === 'PENDING'
                                ? 'warning'
                                : report.status === 'RESOLVED'
                                ? 'success'
                                : 'secondary'
                            }
                          >
                            {report.status}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-400 mb-2 space-y-1">
                          {isPostReport ? (
                            <>
                              <div className="flex items-center gap-2">
                                <span>投稿者: {targetOwner?.name || 'Unknown'}</span>
                                {targetOwner?.id && (
                                  <>
                                    <code className="text-xs font-mono bg-dark-800 px-1 rounded">{targetOwner.id}</code>
                                    <button
                                      onClick={() => {
                                        navigator.clipboard.writeText(targetOwner.id);
                                        toast.success('投稿者IDをコピーしました');
                                      }}
                                      className="p-0.5 hover:bg-dark-700 rounded"
                                      title="IDをコピー"
                                    >
                                      <Copy size={10} />
                                    </button>
                                  </>
                                )}
                              </div>
                              {targetId && (
                                <div className="flex items-center gap-2">
                                  <span>投稿ID:</span>
                                  <code className="text-xs font-mono bg-dark-800 px-1 rounded">{targetId}</code>
                                  <button
                                    onClick={() => {
                                      navigator.clipboard.writeText(targetId);
                                      toast.success('投稿IDをコピーしました');
                                    }}
                                    className="p-0.5 hover:bg-dark-700 rounded"
                                    title="IDをコピー"
                                  >
                                    <Copy size={10} />
                                  </button>
                                </div>
                              )}
                            </>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span>対象ユーザー: {targetOwner?.name || targetOwner?.email || 'Unknown'}</span>
                              {targetId && (
                                <>
                                  <code className="text-xs font-mono bg-dark-800 px-1 rounded">{targetId}</code>
                                  <button
                                    onClick={() => {
                                      navigator.clipboard.writeText(targetId);
                                      toast.success('対象ユーザーIDをコピーしました');
                                    }}
                                    className="p-0.5 hover:bg-dark-700 rounded"
                                    title="IDをコピー"
                                  >
                                    <Copy size={10} />
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <span>通報者: {report.user.name || report.user.email}</span>
                            <code className="text-xs font-mono bg-dark-800 px-1 rounded">{report.user.id}</code>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(report.user.id);
                                toast.success('通報者IDをコピーしました');
                              }}
                              className="p-0.5 hover:bg-dark-700 rounded"
                              title="IDをコピー"
                            >
                              <Copy size={10} />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-gray-400 mb-4">
                          {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true, locale: ja })}
                        </p>
                        <div className="bg-dark-900/50 p-4 rounded-lg mb-4">
                          <p className="text-sm font-medium text-white mb-1">通報理由: {report.reason}</p>
                          {report.details && <p className="text-sm text-gray-300">{report.details}</p>}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 flex-wrap">
                      {isPostReport && report.post ? (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            leftIcon={<Eye size={16} />}
                            onClick={() => window.open(`/posts/${report.post?.id}`, '_blank')}
                          >
                            投稿を見る
                          </Button>

                          {report.status === 'PENDING' && (
                            <>
                              <Button
                                variant="danger"
                                size="sm"
                                leftIcon={<X size={16} />}
                                onClick={() => {
                                  if (confirm('この投稿を削除しますか？')) {
                                    const postId = report.post?.id;
                                    if (!postId) {
                                      toast.error('投稿IDを取得できませんでした');
                                      return;
                                    }
                                    deletePostMutation.mutate(postId);
                                    updateReportMutation.mutate({
                                      reportId: report.id,
                                      status: 'RESOLVED',
                                      resolution: '投稿を削除しました',
                                    });
                                  }
                                }}
                              >
                                投稿を削除
                              </Button>

                              <Button
                                variant="ghost"
                                size="sm"
                                leftIcon={<Check size={16} />}
                                onClick={() => {
                                  updateReportMutation.mutate({
                                    reportId: report.id,
                                    status: 'DISMISSED',
                                    resolution: '問題なしと判断',
                                  });
                                }}
                              >
                                却下
                              </Button>
                            </>
                          )}
                        </>
                      ) : (
                        report.status === 'PENDING' && (
                          <>
                            <Button
                              variant="primary"
                              size="sm"
                              leftIcon={<Check size={16} />}
                              onClick={() => {
                                updateReportMutation.mutate({
                                  reportId: report.id,
                                  status: 'RESOLVED',
                                  resolution: 'プロフィールを確認・対応しました',
                                });
                              }}
                            >
                              対応済みにする
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              leftIcon={<X size={16} />}
                              onClick={() => {
                                updateReportMutation.mutate({
                                  reportId: report.id,
                                  status: 'DISMISSED',
                                  resolution: '問題なしと判断',
                                });
                              }}
                            >
                              却下
                            </Button>
                          </>
                        )
                      )}
                    </div>
                  </Card>
                );
              })()
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Flag size={48} className="mx-auto mb-4 text-gray-500" />
            <p className="text-gray-400">通報はありません</p>
          </Card>
        )}
      </div>
    </div>
  );
}

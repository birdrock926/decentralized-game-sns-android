'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import toast from 'react-hot-toast';
import { Users, Ban, CheckCircle, Search, Copy } from 'lucide-react';
import Card from '@/components/ui/Card';
import Loading from '@/components/ui/Loading';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import Input from '@/components/ui/Input';

interface User {
  id: string;
  name?: string;
  email?: string;
  image?: string;
  role: string;
  isBanned: boolean;
  createdAt: string;
  _count: {
    posts: number;
  };
}

export default function AdminUsersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    } else if (session?.user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [session, status, router]);

  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ['admin-users', searchQuery],
    queryFn: async () => {
      const response = await apiClient.get(`/api/admin/users?q=${searchQuery}`);
      return response.data;
    },
    enabled: session?.user?.role === 'ADMIN',
  });

  const banUserMutation = useMutation({
    mutationFn: async ({ userId, reason }: { userId: string; reason: string }) => {
      await apiClient.post(`/api/admin/users/${userId}/ban`, { reason });
    },
    onSuccess: () => {
      toast.success('ユーザーをBANしました');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: () => {
      toast.error('BANに失敗しました');
    },
  });

  const unbanUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      await apiClient.post(`/api/admin/users/${userId}/unban`);
    },
    onSuccess: () => {
      toast.success('BANを解除しました');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: () => {
      toast.error('BAN解除に失敗しました');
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
          <Users className="text-accent-500" size={32} />
          <h1 className="text-4xl font-bold">ユーザー管理</h1>
        </div>

        <div className="mb-6">
          <Input
            icon={<Search size={20} />}
            placeholder="ユーザー名またはメールで検索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-md"
          />
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loading size="lg" />
          </div>
        ) : users && users.length > 0 ? (
          <div className="space-y-4">
            {users.map((user) => (
              <Card key={user.id} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar src={user.image} alt={user.name || 'User'} size="lg" />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-lg">{user.name || 'No name'}</h3>
                        <Badge variant={user.role === 'ADMIN' ? 'primary' : 'secondary'}>
                          {user.role}
                        </Badge>
                        {user.isBanned && <Badge variant="danger">BANNED</Badge>}
                      </div>
                      <p className="text-sm text-gray-400">{user.email}</p>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <span className="font-mono">{user.id}</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(user.id);
                            toast.success('IDをコピーしました');
                          }}
                          className="p-1 hover:bg-dark-700 rounded"
                          title="IDをコピー"
                        >
                          <Copy size={12} />
                        </button>
                      </div>
                      <p className="text-sm text-gray-500">投稿数: {user._count.posts}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {user.isBanned ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<CheckCircle size={16} />}
                        onClick={() => unbanUserMutation.mutate(user.id)}
                      >
                        BAN解除
                      </Button>
                    ) : (
                      user.role !== 'ADMIN' && (
                        <Button
                          variant="danger"
                          size="sm"
                          leftIcon={<Ban size={16} />}
                          onClick={() => {
                            const reason = prompt('BAN理由を入力してください:');
                            if (reason) {
                              banUserMutation.mutate({ userId: user.id, reason });
                            }
                          }}
                        >
                          BAN
                        </Button>
                      )
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Users size={48} className="mx-auto mb-4 text-gray-500" />
            <p className="text-gray-400">ユーザーが見つかりません</p>
          </Card>
        )}
      </div>
    </div>
  );
}

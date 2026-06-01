'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import { Shield, FileText, Flag, Users, Bell, Mail, Trash2, Ban } from 'lucide-react';
import Card from '@/components/ui/Card';
import Loading from '@/components/ui/Loading';
import Link from 'next/link';

interface AdminStats {
  pendingReports: number;
  totalPosts: number;
  totalUsers: number;
  deletedPosts: number;
  bannedUsers: number;
  pendingContacts: number;
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const { data: stats } = useQuery<AdminStats>({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const response = await apiClient.get('/api/admin/stats');
      return response.data;
    },
    enabled: session?.user?.role === 'ADMIN',
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    } else if (session?.user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [session, status, router]);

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
          <Shield className="text-primary-500" size={32} />
          <h1 className="text-4xl font-bold">
            <span className="gradient-text">管理画面</span>
          </h1>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">未処理通報</p>
                <p className="text-2xl font-bold text-red-500">{stats?.pendingReports ?? '-'}</p>
              </div>
              <Flag className="text-red-500" size={24} />
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">問い合わせ</p>
                <p className="text-2xl font-bold text-orange-500">{stats?.pendingContacts ?? '-'}</p>
              </div>
              <Mail className="text-orange-500" size={24} />
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">投稿数</p>
                <p className="text-2xl font-bold text-primary-500">{stats?.totalPosts ?? '-'}</p>
              </div>
              <FileText className="text-primary-500" size={24} />
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">削除済み</p>
                <p className="text-2xl font-bold text-gray-500">{stats?.deletedPosts ?? '-'}</p>
              </div>
              <Trash2 className="text-gray-500" size={24} />
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">ユーザー</p>
                <p className="text-2xl font-bold text-accent-500">{stats?.totalUsers ?? '-'}</p>
              </div>
              <Users className="text-accent-500" size={24} />
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">BAN済み</p>
                <p className="text-2xl font-bold text-red-400">{stats?.bannedUsers ?? '-'}</p>
              </div>
              <Ban className="text-red-400" size={24} />
            </div>
          </Card>
        </div>

        {/* Admin Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link href="/admin/contact">
            <Card hover className="p-6 text-center">
              <Mail className="text-primary-500 mx-auto mb-4" size={48} />
              <h3 className="font-bold text-lg mb-2">問い合わせ</h3>
              <p className="text-sm text-gray-400">ユーザーからの連絡を確認・対応</p>
            </Card>
          </Link>

          <Link href="/admin/reports">
            <Card hover className="p-6 text-center">
              <Flag className="text-red-500 mx-auto mb-4" size={48} />
              <h3 className="font-bold text-lg mb-2">通報管理</h3>
              <p className="text-sm text-gray-400">ユーザーからの通報を確認・処理</p>
            </Card>
          </Link>

          <Link href="/admin/posts">
            <Card hover className="p-6 text-center">
              <FileText className="text-primary-500 mx-auto mb-4" size={48} />
              <h3 className="font-bold text-lg mb-2">投稿管理</h3>
              <p className="text-sm text-gray-400">すべての投稿を管理・削除</p>
            </Card>
          </Link>

          <Link href="/admin/users">
            <Card hover className="p-6 text-center">
              <Users className="text-accent-500 mx-auto mb-4" size={48} />
              <h3 className="font-bold text-lg mb-2">ユーザー管理</h3>
              <p className="text-sm text-gray-400">ユーザーのBAN・管理</p>
            </Card>
          </Link>

          <Link href="/admin/notifications">
            <Card hover className="p-6 text-center">
              <Bell className="text-yellow-500 mx-auto mb-4" size={48} />
              <h3 className="font-bold text-lg mb-2">通知送信</h3>
              <p className="text-sm text-gray-400">全ユーザーへの通知を送信</p>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}

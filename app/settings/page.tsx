'use client';

import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Settings as SettingsIcon, Bell, User, Lock, Trash2, LogOut, Shield, Info } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import Card from '@/components/ui/Card';
import Loading from '@/components/ui/Loading';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Link from 'next/link';

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
    if (session?.user) {
      setName(session.user.name || '');
    }
  }, [session, status, router]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: { name: string }) => {
      await axios.patch('/api/user/profile', data);
    },
    onSuccess: () => {
      toast.success('プロフィールを更新しました');
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
    onError: () => {
      toast.error('更新に失敗しました');
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      await axios.delete('/api/user/account');
    },
    onSuccess: () => {
      toast.success('アカウントを削除しました');
      signOut({ callbackUrl: '/' });
    },
    onError: () => {
      toast.error('削除に失敗しました');
    },
  });

  const handleUpdateProfile = () => {
    if (!name.trim()) {
      toast.error('名前を入力してください');
      return;
    }
    updateProfileMutation.mutate({ name: name.trim() });
  };

  const handleDeleteAccount = () => {
    if (confirm('本当にアカウントを削除しますか？この操作は取り消せません。')) {
      if (confirm('すべてのデータが完全に削除されます。本当によろしいですか？')) {
        deleteAccountMutation.mutate();
      }
    }
  };

  if (status === 'loading' || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <SettingsIcon className="text-primary-500" size={32} />
          <h1 className="text-4xl font-bold">
            <span className="gradient-text">設定</span>
          </h1>
        </div>

        <div className="space-y-6">
          {/* プロフィール設定 */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <User className="text-primary-500" size={24} />
              <h2 className="text-2xl font-bold">プロフィール</h2>
            </div>

            <div className="space-y-4">
              <Input
                label="表示名"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="あなたの表示名"
              />

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  メールアドレス
                </label>
                <p className="text-gray-400">{session.user.email}</p>
              </div>

              <Button
                variant="primary"
                onClick={handleUpdateProfile}
                isLoading={updateProfileMutation.isPending}
              >
                プロフィールを更新
              </Button>
            </div>
          </Card>

          {/* 通知設定 */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Bell className="text-accent-500" size={24} />
              <h2 className="text-2xl font-bold">通知設定</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">いいね通知</p>
                  <p className="text-sm text-gray-400">投稿にいいねがついた時に通知</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notificationsEnabled}
                    onChange={(e) => setNotificationsEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">運営からの通知</p>
                  <p className="text-sm text-gray-400">重要なお知らせを受け取る</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={true}
                    disabled
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
            </div>
          </Card>

          {/* プライバシーとセキュリティ */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Lock className="text-yellow-500" size={24} />
              <h2 className="text-2xl font-bold">プライバシーとセキュリティ</h2>
            </div>

            <div className="space-y-3">
              <Link href="/privacy">
                <div className="p-3 rounded-lg hover:bg-dark-700/50 transition-colors cursor-pointer">
                  <p className="font-medium">プライバシーポリシー</p>
                  <p className="text-sm text-gray-400">データの取り扱いについて</p>
                </div>
              </Link>

              <Link href="/terms">
                <div className="p-3 rounded-lg hover:bg-dark-700/50 transition-colors cursor-pointer">
                  <p className="font-medium">利用規約</p>
                  <p className="text-sm text-gray-400">サービス利用のルール</p>
                </div>
              </Link>
            </div>
          </Card>

          {/* サポート */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Info className="text-blue-500" size={24} />
              <h2 className="text-2xl font-bold">サポート</h2>
            </div>

            <div className="space-y-3">
              <Link href="/about">
                <div className="p-3 rounded-lg hover:bg-dark-700/50 transition-colors cursor-pointer">
                  <p className="font-medium">アプリについて</p>
                  <p className="text-sm text-gray-400">バージョン情報と詳細</p>
                </div>
              </Link>

              <Link href="/contact">
                <div className="p-3 rounded-lg hover:bg-dark-700/50 transition-colors cursor-pointer">
                  <p className="font-medium">お問い合わせ</p>
                  <p className="text-sm text-gray-400">質問やフィードバックを送信</p>
                </div>
              </Link>
            </div>
          </Card>

          {/* 危険なアクション */}
          <Card className="p-6 border-red-500/50">
            <div className="flex items-center gap-2 mb-4">
              <Trash2 className="text-red-500" size={24} />
              <h2 className="text-2xl font-bold text-red-500">危険な操作</h2>
            </div>

            <div className="space-y-4">
              <div>
                <Button
                  variant="ghost"
                  leftIcon={<LogOut size={20} />}
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="w-full"
                >
                  ログアウト
                </Button>
              </div>

              <div>
                <p className="text-sm text-gray-400 mb-2">
                  アカウントを削除すると、すべてのデータが完全に削除されます。この操作は取り消せません。
                </p>
                <Button
                  variant="danger"
                  leftIcon={<Trash2 size={20} />}
                  onClick={handleDeleteAccount}
                  isLoading={deleteAccountMutation.isPending}
                  className="w-full"
                >
                  アカウントを削除
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

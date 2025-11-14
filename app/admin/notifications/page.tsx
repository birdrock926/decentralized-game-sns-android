'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import toast from 'react-hot-toast';
import { Bell, Send } from 'lucide-react';
import Card from '@/components/ui/Card';
import Loading from '@/components/ui/Loading';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { isNative } from '@/lib/platform';

const notificationSchema = z.object({
  title: z.string().min(1, 'タイトルは必須です').max(100),
  message: z.string().min(1, 'メッセージは必須です').max(500),
  link: z.string().optional(),
});

type NotificationFormData = z.infer<typeof notificationSchema>;

export default function AdminNotificationsPage() {
  const native = isNative();
  const { data: sessionData, status: sessionStatus } = useSession();
  const session = native ? null : sessionData;
  const status = native ? 'unauthenticated' : sessionStatus;
  const router = useRouter();

  useEffect(() => {
    if (!native && status === 'unauthenticated') {
      router.push('/auth/signin');
    } else if (!native && session?.user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [session, status, router, native]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<NotificationFormData>({
    resolver: zodResolver(notificationSchema),
  });

  const sendNotificationMutation = useMutation({
    mutationFn: async (data: NotificationFormData) => {
      const response = await apiClient.post('/api/admin/notifications', data);
      return response.data;
    },
    onSuccess: () => {
      toast.success('全ユーザーに通知を送信しました');
      reset();
    },
    onError: () => {
      toast.error('通知の送信に失敗しました');
    },
  });

  const onSubmit = (data: NotificationFormData) => {
    if (confirm('全ユーザーに通知を送信しますか？')) {
      sendNotificationMutation.mutate(data);
    }
  };

  if (status === 'loading' || !session || session.user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Bell className="text-yellow-500" size={32} />
          <h1 className="text-4xl font-bold">通知送信</h1>
        </div>

        <Card className="p-8">
          <p className="text-gray-400 mb-6">
            すべてのユーザーに通知を送信します。重要なお知らせやメンテナンス情報などにご利用ください。
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="タイトル"
              placeholder="通知のタイトル"
              error={errors.title?.message}
              {...register('title')}
            />

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                メッセージ
              </label>
              <textarea
                rows={5}
                placeholder="通知のメッセージ"
                className="w-full px-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none"
                {...register('message')}
              />
              {errors.message && (
                <p className="mt-1 text-sm text-red-500">{errors.message.message}</p>
              )}
            </div>

            <Input
              label="リンク（任意）"
              placeholder="https://example.com"
              error={errors.link?.message}
              {...register('link')}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              leftIcon={<Send size={20} />}
              isLoading={sendNotificationMutation.isPending}
              className="w-full"
            >
              全ユーザーに送信
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

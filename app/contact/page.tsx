'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Mail, Send } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import apiClient from '@/lib/api-client';
import toast from 'react-hot-toast';
import Link from 'next/link';

const schema = z.object({
  type: z.enum(['BUG', 'FEATURE', 'ACCOUNT', 'PAYMENT', 'ABUSE', 'OTHER']),
  subject: z.string().min(3, '件名は3文字以上で入力してください').max(120, '件名が長すぎます'),
  message: z.string().min(10, '内容は10文字以上で入力してください').max(1000, '内容が長すぎます'),
});

type FormValues = z.infer<typeof schema>;

const contactTypes = [
  { value: 'BUG', label: '不具合' },
  { value: 'FEATURE', label: '機能要望' },
  { value: 'ACCOUNT', label: 'アカウント/ログイン' },
  { value: 'PAYMENT', label: '課金/請求' },
  { value: 'ABUSE', label: '違反報告・迷惑行為' },
  { value: 'OTHER', label: 'その他' },
];

export default function ContactPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: 'BUG',
      subject: '',
      message: '',
    },
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  const onSubmit = async (values: FormValues) => {
    try {
      await apiClient.post('/api/contact', values);
      toast.success('送信しました。返信をお待ちください。');
      reset();
    } catch (error: any) {
      const msg = error?.response?.data?.error || '送信に失敗しました';
      toast.error(msg);
    }
  };

  if (status === 'loading' || !session) {
    return null;
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Mail className="text-primary-500" size={32} />
          <h1 className="text-4xl font-bold">
            <span className="gradient-text">お問い合わせ</span>
          </h1>
        </div>

        <Card className="p-6 bg-dark-800/50">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm text-gray-300 mb-2">種別</label>
              <select
                {...register('type')}
                className="w-full bg-dark-900 border border-dark-700 rounded-lg px-3 py-2"
              >
                {contactTypes.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">件名</label>
              <input
                {...register('subject')}
                className="w-full bg-dark-900 border border-dark-700 rounded-lg px-3 py-2"
                placeholder="例: ログイン後に画面が真っ白になる"
              />
              {errors.subject && <p className="text-sm text-red-400 mt-1">{errors.subject.message}</p>}
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">内容</label>
              <textarea
                {...register('message')}
                className="w-full bg-dark-900 border border-dark-700 rounded-lg px-3 py-2 min-h-[180px]"
                placeholder="発生した操作手順、端末/OS、エラー表示など詳しく記載してください。"
              />
              {errors.message && <p className="text-sm text-red-400 mt-1">{errors.message.message}</p>}
            </div>

            <Button type="submit" disabled={isSubmitting} leftIcon={<Send size={16} />}>
              {isSubmitting ? '送信中...' : '送信する'}
            </Button>
          </form>

          <div className="mt-6 p-4 bg-primary-500/10 border border-primary-500/30 rounded-lg text-sm text-gray-300">
            ログイン中のアカウント情報と環境情報を添えて送信します。返信が必要な場合は設定ページのメールアドレスを最新に保ってください。
            <div className="mt-2">
              メールで直接連絡する場合:{" "}
              <Link href="mailto:birdrock621@gmail.com" className="text-primary-400 underline">
                birdrock621@gmail.com
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

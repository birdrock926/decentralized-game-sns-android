'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Send } from 'lucide-react';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';

const contactSchema = z.object({
  name: z.string().min(1, '名前は必須です'),
  email: z.string().email('有効なメールアドレスを入力してください'),
  subject: z.string().min(1, '件名は必須です'),
  message: z.string().min(10, 'メッセージは10文字以上で入力してください'),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'お問い合わせの送信に失敗しました');
      }

      setIsSubmitted(true);
      toast.success('お問い合わせを送信しました');
      reset();

      setTimeout(() => {
        setIsSubmitted(false);
      }, 5000);
    } catch (error) {
      console.error('Contact form error:', error);
      toast.error(error instanceof Error ? error.message : 'お問い合わせの送信に失敗しました');
    }
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Mail className="text-primary-500" size={32} />
          <h1 className="text-4xl font-bold">
            <span className="gradient-text">お問い合わせ</span>
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">お問い合わせフォーム</h2>
            <p className="text-gray-400 mb-6">
              ご質問、ご意見、バグ報告など、お気軽にお問い合わせください。
              通常、2-3営業日以内にご返信いたします。
            </p>

            {isSubmitted && (
              <div className="mb-6 p-4 bg-green-500/10 border border-green-500/50 rounded-lg">
                <p className="text-green-500 text-sm">
                  お問い合わせを受け付けました。ご連絡ありがとうございます。
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="お名前"
                placeholder="山田 太郎"
                error={errors.name?.message}
                {...register('name')}
              />

              <Input
                label="メールアドレス"
                type="email"
                placeholder="example@email.com"
                error={errors.email?.message}
                {...register('email')}
              />

              <Input
                label="件名"
                placeholder="お問い合わせの件名"
                error={errors.subject?.message}
                {...register('subject')}
              />

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  メッセージ
                </label>
                <textarea
                  rows={6}
                  placeholder="お問い合わせ内容をご記入ください"
                  className="w-full px-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none"
                  {...register('message')}
                />
                {errors.message && (
                  <p className="mt-1 text-sm text-red-500">{errors.message.message}</p>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                leftIcon={<Send size={20} />}
                className="w-full"
              >
                送信
              </Button>
            </form>
          </Card>

          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">よくある質問</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold mb-2">Q. アカウントを削除するには？</h3>
                  <p className="text-gray-400 text-sm">
                    A. 設定ページから「アカウントを削除」ボタンをクリックしてください。
                  </p>
                </div>

                <div>
                  <h3 className="font-bold mb-2">Q. パスワードを忘れた場合は？</h3>
                  <p className="text-gray-400 text-sm">
                    A. 当サービスではソーシャルログイン（Google、Twitter）を使用しているため、パスワードの管理は不要です。
                  </p>
                </div>

                <div>
                  <h3 className="font-bold mb-2">Q. 不適切な投稿を見つけた場合は？</h3>
                  <p className="text-gray-400 text-sm">
                    A. 投稿の右上にあるメニューから「通報」を選択してください。
                  </p>
                </div>

                <div>
                  <h3 className="font-bold mb-2">Q. ゲーム情報が間違っている場合は？</h3>
                  <p className="text-gray-400 text-sm">
                    A. ゲーム情報はSteam APIから自動取得しています。修正が必要な場合はお問い合わせください。
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">その他の連絡方法</h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-400 mb-1">Twitter</p>
                  <a href="https://twitter.com/gamestats" target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:underline">
                    @gamestats
                  </a>
                </div>

                <div>
                  <p className="text-sm text-gray-400 mb-1">メールアドレス</p>
                  <a href="mailto:support@gamestats.example.com" className="text-primary-400 hover:underline">
                    support@gamestats.example.com
                  </a>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

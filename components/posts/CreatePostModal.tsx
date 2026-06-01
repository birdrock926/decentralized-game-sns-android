'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import toast from 'react-hot-toast';
import { useSession } from 'next-auth/react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import TagInput from '@/components/ui/TagInput';
import { Star } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

interface CreatePostModalProps {
  game: {
    id: string;
    platform: 'steam';
    name: string;
    image?: string;
  };
  isOpen: boolean;
  onClose: () => void;
}

export default function CreatePostModal({ game, isOpen, onClose }: CreatePostModalProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const [rating, setRating] = useState(5);
  const [tags, setTags] = useState<string[]>([]);
  const [isAnonymous, setIsAnonymous] = useState(!session);

  // スキーマを翻訳付きで定義
  const postSchema = z.object({
    title: z.string().min(1, t('createPost.titleRequired')).max(100, t('createPost.titleMaxLength')),
    content: z.string().min(1, t('createPost.contentRequired')).max(2000, t('createPost.contentMaxLength')),
    rating: z.number().min(1).max(5),
    anonymousName: z.string().max(50).optional(),
  });

  type PostFormData = z.infer<typeof postSchema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<PostFormData>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      rating: 5,
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: PostFormData) => {
      const response = await apiClient.post('/api/posts', {
        ...data,
        gameId: game.id,
        gameName: game.name,
        gameImage: game.image,
        platform: game.platform,
        tags: tags.length > 0 ? tags : undefined,
        isAnonymous,
        anonymousName: isAnonymous ? data.anonymousName || 'Anonymous' : undefined,
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success(t('createPost.success'));
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      reset();
      setTags([]);
      setRating(5);
      setIsAnonymous(!session);
      onClose();
    },
    onError: (error: any) => {
      console.error('投稿作成失敗:', error);

      // ネットワークエラーの判定
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        toast.error('サーバーに接続できません。サーバーが起動しているか確認してください。');
        return;
      }

      // サーバーからのエラーレスポンス
      if (error?.response?.data?.error) {
        toast.error(`投稿に失敗しました: ${error.response.data.error}`);
        return;
      }

      // その他のエラー
      const errorMessage = error?.message || t('createPost.error');
      toast.error(`投稿に失敗しました: ${errorMessage}`);
    },
  });

  const onSubmit = (data: PostFormData) => {
    createPostMutation.mutate({ ...data, rating });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${game.name}${t('createPost.gameTitle')}`}
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Input
          label={t('createPost.titleLabel')}
          placeholder={t('createPost.titlePlaceholder')}
          error={errors.title?.message}
          {...register('title')}
        />

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            {t('createPost.rating')}
          </label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                className="transition-transform hover:scale-110"
              >
                <Star
                  size={32}
                  className={value <= rating ? 'fill-yellow-500 text-yellow-500' : 'text-gray-600'}
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            {t('createPost.contentLabel')}
          </label>
          <textarea
            rows={6}
            placeholder={t('createPost.contentPlaceholder')}
            className="w-full px-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none"
            {...register('content')}
          />
          {errors.content && (
            <p className="mt-1 text-sm text-red-500">{errors.content.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            {t('createPost.tags')}
          </label>
          <TagInput
            value={tags}
            onChange={setTags}
            maxTags={10}
            placeholder={t('createPost.tagsPlaceholder')}
          />
        </div>

        {session && (
          <div className="flex items-center gap-3 p-4 bg-dark-800/30 rounded-lg border border-dark-700">
            <input
              type="checkbox"
              id="isAnonymous"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="w-4 h-4 text-primary-500 bg-dark-700 border-dark-600 rounded focus:ring-primary-500"
            />
            <label htmlFor="isAnonymous" className="text-sm text-gray-300">
              {t('createPost.anonymous')}
            </label>
          </div>
        )}

        {isAnonymous && (
          <Input
            label={t('createPost.anonymousName')}
            placeholder={t('createPost.anonymousNamePlaceholder')}
            error={errors.anonymousName?.message}
            {...register('anonymousName')}
          />
        )}

        <div className="flex gap-4 justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            {t('button.cancel')}
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={createPostMutation.isPending}
          >
            {createPostMutation.isPending ? t('createPost.creating') : t('button.post')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

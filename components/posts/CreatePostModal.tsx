'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useSession } from 'next-auth/react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import TagInput from '@/components/ui/TagInput';
import { Star } from 'lucide-react';

const postSchema = z.object({
  title: z.string().min(1, 'タイトルは必須です').max(100, 'タイトルは100文字以内で入力してください'),
  content: z.string().min(10, '内容は10文字以上で入力してください').max(2000, '内容は2000文字以内で入力してください'),
  rating: z.number().min(1).max(5),
  anonymousName: z.string().max(50).optional(),
});

type PostFormData = z.infer<typeof postSchema>;

interface CreatePostModalProps {
  game: {
    id: string;
    platform: 'steam' | 'itch';
    name: string;
    image?: string;
  };
  isOpen: boolean;
  onClose: () => void;
}

export default function CreatePostModal({ game, isOpen, onClose }: CreatePostModalProps) {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const [rating, setRating] = useState(5);
  const [tags, setTags] = useState<string[]>([]);
  const [isAnonymous, setIsAnonymous] = useState(!session);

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
      const response = await axios.post('/api/posts', {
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
      toast.success('投稿を作成しました！');
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      reset();
      setTags([]);
      setRating(5);
      setIsAnonymous(!session);
      onClose();
    },
    onError: () => {
      toast.error('投稿の作成に失敗しました');
    },
  });

  const onSubmit = (data: PostFormData) => {
    createPostMutation.mutate({ ...data, rating });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`${game.name}の投稿を作成`} size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Input
          label="タイトル"
          placeholder="この投稿のタイトルを入力..."
          error={errors.title?.message}
          {...register('title')}
        />

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            評価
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
            内容
          </label>
          <textarea
            rows={6}
            placeholder="このゲームについてのあなたの感想を共有しましょう..."
            className="w-full px-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none"
            {...register('content')}
          />
          {errors.content && (
            <p className="mt-1 text-sm text-red-500">{errors.content.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            タグ（最大10個）
          </label>
          <TagInput value={tags} onChange={setTags} maxTags={10} />
          <p className="mt-1 text-xs text-gray-500">
            タグを追加すると、他のユーザーが投稿を見つけやすくなります
          </p>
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
              匿名で投稿する
            </label>
          </div>
        )}

        {isAnonymous && (
          <Input
            label="表示名（匿名時）"
            placeholder="匿名"
            error={errors.anonymousName?.message}
            {...register('anonymousName')}
          />
        )}

        <div className="flex gap-4 justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            キャンセル
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={createPostMutation.isPending}
          >
            投稿する
          </Button>
        </div>
      </form>
    </Modal>
  );
}

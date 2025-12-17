'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import toast from 'react-hot-toast';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import TagInput from '@/components/ui/TagInput';
import { Star } from 'lucide-react';

interface EditPostModalProps {
  post: {
    id: string;
    title: string;
    content: string;
    rating?: number;
    tags?: Array<{ id: string; name: string; slug: string }>;
  };
  isOpen: boolean;
  onClose: () => void;
}

const postSchema = z.object({
  title: z.string().min(1, 'タイトルは必須です').max(100, 'タイトルは100文字以内で入力してください'),
  content: z.string().min(1, '内容は必須です').max(2000, '内容は2000文字以内で入力してください'),
  rating: z.number().min(1).max(5),
});

type PostFormData = z.infer<typeof postSchema>;

export default function EditPostModal({ post, isOpen, onClose }: EditPostModalProps) {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(post.rating || 5);
  const [tags, setTags] = useState<string[]>(
    Array.isArray(post.tags) ? post.tags.map((tag) => tag.name) : []
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<PostFormData>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: post.title,
      content: post.content,
      rating: post.rating || 5,
    },
  });

  useEffect(() => {
    setRating(post.rating || 5);
    setTags(Array.isArray(post.tags) ? post.tags.map((tag) => tag.name) : []);
  }, [post]);

  const updatePostMutation = useMutation({
    mutationFn: async (data: PostFormData) => {
      try {
        const response = await apiClient.patch(`/api/posts/${post.id}`, {
          ...data,
          tags: tags.length > 0 ? tags : undefined,
        });
        return response.data;
      } catch (error: any) {
        console.error('投稿更新エラー:', error);
        throw error;
      }
    },
    onSuccess: () => {
      toast.success('投稿を更新しました');
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      onClose();
    },
    onError: (error: any) => {
      console.error('投稿更新失敗:', error);
      const errorMessage = error?.response?.data?.error || error?.message || '投稿の更新に失敗しました';
      toast.error(`更新に失敗しました: ${errorMessage}`);
    },
  });

  const onSubmit = (data: PostFormData) => {
    updatePostMutation.mutate({ ...data, rating });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="投稿を編集"
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Input
          label="タイトル"
          placeholder="投稿のタイトルを入力してください"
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
            placeholder="投稿の内容を入力してください"
            className="w-full px-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none"
            {...register('content')}
          />
          {errors.content && (
            <p className="mt-1 text-sm text-red-500">{errors.content.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            タグ
          </label>
          <TagInput
            value={tags}
            onChange={setTags}
            maxTags={10}
            placeholder="タグを追加 (Enterキーで追加)"
          />
        </div>

        <div className="flex gap-4 justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            キャンセル
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={updatePostMutation.isPending}
          >
            {updatePostMutation.isPending ? '更新中...' : '更新'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

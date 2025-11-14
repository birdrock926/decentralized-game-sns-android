'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

const profileSchema = z.object({
  name: z.string().min(1, '名前は必須です').max(50, '名前は50文字以内で入力してください'),
  bio: z.string().max(200, '自己紹介は200文字以内で入力してください').optional(),
  location: z.string().max(50, '場所は50文字以内で入力してください').optional(),
  website: z.string().url('有効なURLを入力してください').optional().or(z.literal('')),
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    id: string;
    name: string | null;
    bio: string | null;
    location: string | null;
    website: string | null;
  };
}

export default function EditProfileModal({ isOpen, onClose, user }: EditProfileModalProps) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name || '',
      bio: user.bio || '',
      location: user.location || '',
      website: user.website || '',
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      const response = await apiClient.patch(`/api/users/${user.id}`, data);
      return response.data;
    },
    onSuccess: () => {
      toast.success('プロフィールを更新しました！');
      queryClient.invalidateQueries({ queryKey: ['user', user.id] });
      router.refresh();
      onClose();
    },
    onError: () => {
      toast.error('プロフィールの更新に失敗しました');
    },
  });

  const onSubmit = (data: ProfileFormData) => {
    updateProfileMutation.mutate(data);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="プロフィール編集" size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Input
          label="名前"
          placeholder="あなたの名前"
          error={errors.name?.message}
          {...register('name')}
        />

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            自己紹介
          </label>
          <textarea
            rows={4}
            placeholder="自己紹介を入力してください..."
            className="w-full px-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none"
            {...register('bio')}
          />
          {errors.bio && (
            <p className="mt-1 text-sm text-red-500">{errors.bio.message}</p>
          )}
        </div>

        <Input
          label="場所"
          placeholder="例: 東京, 日本"
          error={errors.location?.message}
          {...register('location')}
        />

        <Input
          label="ウェブサイト"
          placeholder="https://example.com"
          error={errors.website?.message}
          {...register('website')}
        />

        <div className="flex gap-4 justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            キャンセル
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={updateProfileMutation.isPending}
          >
            保存
          </Button>
        </div>
      </form>
    </Modal>
  );
}

'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import toast from 'react-hot-toast';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';

const reportSchema = z.object({
  reason: z.string().min(1, '理由を選択してください'),
  details: z.string().max(500, '詳細は500文字以内で入力してください').optional(),
});

type ReportFormData = z.infer<typeof reportSchema>;

interface ReportModalProps {
  postId: string;
  isOpen: boolean;
  onClose: () => void;
}

const REPORT_REASONS = [
  'スパムまたは誤解を招く内容',
  '不適切な言葉遣い',
  '嫌がらせ',
  '著作権侵害',
  'その他',
];

export default function ReportModal({ postId, isOpen, onClose }: ReportModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ReportFormData>({
    resolver: zodResolver(reportSchema),
  });

  const reportMutation = useMutation({
    mutationFn: async (data: ReportFormData) => {
      const response = await apiClient.post(`/api/posts/${postId}/report`, data);
      return response.data;
    },
    onSuccess: () => {
      toast.success('通報を送信しました。ご協力ありがとうございます。');
      reset();
      onClose();
    },
    onError: () => {
      toast.error('通報の送信に失敗しました');
    },
  });

  const onSubmit = (data: ReportFormData) => {
    reportMutation.mutate(data);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="投稿を通報" size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            通報理由
          </label>
          <select
            className="w-full px-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
            {...register('reason')}
          >
            <option value="">選択してください</option>
            {REPORT_REASONS.map((reason) => (
              <option key={reason} value={reason}>
                {reason}
              </option>
            ))}
          </select>
          {errors.reason && (
            <p className="mt-1 text-sm text-red-500">{errors.reason.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            詳細（任意）
          </label>
          <textarea
            rows={4}
            placeholder="追加の詳細情報があれば入力してください..."
            className="w-full px-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none"
            {...register('details')}
          />
          {errors.details && (
            <p className="mt-1 text-sm text-red-500">{errors.details.message}</p>
          )}
        </div>

        <div className="flex gap-4 justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            キャンセル
          </Button>
          <Button
            type="submit"
            variant="danger"
            isLoading={reportMutation.isPending}
          >
            通報する
          </Button>
        </div>
      </form>
    </Modal>
  );
}

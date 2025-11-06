'use client';

import { useState } from 'react';
import { Gift, Play, CheckCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

interface RewardedAdProps {
  onReward: () => void;
  rewardMessage?: string;
  rewardDescription?: string;
  buttonText?: string;
}

export default function RewardedAd({
  onReward,
  rewardMessage = 'プレミアム機能を解放',
  rewardDescription = '広告を最後まで視聴すると報酬を獲得できます',
  buttonText = '広告を見る'
}: RewardedAdProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isWatching, setIsWatching] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const showAd = async () => {
    setIsLoading(true);

    // Simulate ad loading (in production, this would initialize the ad)
    await new Promise(resolve => setTimeout(resolve, 1000));

    setIsLoading(false);
    setIsModalOpen(true);
  };

  const handleWatchAd = async () => {
    setIsWatching(true);
    setProgress(0);

    // Simulate watching ad (5 seconds)
    const duration = 5000;
    const interval = 100;
    const steps = duration / interval;

    for (let i = 0; i <= steps; i++) {
      await new Promise(resolve => setTimeout(resolve, interval));
      setProgress((i / steps) * 100);
    }

    setIsWatching(false);
    setIsCompleted(true);

    // Wait a bit before closing and rewarding
    await new Promise(resolve => setTimeout(resolve, 1000));

    setIsModalOpen(false);
    onReward();

    // Reset state after closing
    setTimeout(() => {
      setIsCompleted(false);
      setProgress(0);
    }, 500);
  };

  return (
    <>
      <Button
        variant="primary"
        onClick={showAd}
        isLoading={isLoading}
        leftIcon={<Gift size={18} />}
      >
        {buttonText}
      </Button>

      <Modal
        isOpen={isModalOpen}
        onClose={() => !isWatching && setIsModalOpen(false)}
        title="広告を視聴して報酬を獲得"
        size="md"
      >
        <div className="text-center py-6">
          {!isWatching && !isCompleted && (
            <>
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-primary-500 to-accent-500 rounded-full flex items-center justify-center">
                <Gift size={40} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{rewardMessage}</h3>
              <p className="text-gray-400 mb-8">
                {rewardDescription}
              </p>
              <div className="bg-dark-700/50 border border-dark-600 rounded-lg p-6 mb-6">
                <div className="text-sm text-gray-500 mb-2">広告時間</div>
                <div className="text-2xl font-bold text-primary-400">約5秒</div>
              </div>
              <Button
                variant="primary"
                onClick={handleWatchAd}
                className="w-full"
                leftIcon={<Play size={18} />}
              >
                広告を視聴する
              </Button>
            </>
          )}

          {isWatching && (
            <>
              <div className="w-20 h-20 mx-auto mb-6 bg-dark-700 rounded-full flex items-center justify-center">
                <div className="animate-spin">
                  <Play size={40} className="text-primary-500" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-4">広告を視聴中...</h3>

              {/* Ad Placeholder */}
              <div className="bg-dark-700 border border-dark-600 rounded-lg p-8 mb-6 min-h-[200px] flex items-center justify-center">
                <div className="text-center">
                  <div className="text-xs text-gray-500 mb-2">広告プレースホルダー</div>
                  <div className="text-gray-400 mb-4">広告がここに表示されます</div>
                  <div className="text-sm text-primary-400 font-medium">
                    {Math.ceil((100 - progress) / 20)}秒...
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-dark-600 rounded-full h-2 mb-2">
                <div
                  className="bg-gradient-to-r from-primary-500 to-accent-500 h-2 rounded-full transition-all duration-100"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500">
                広告を最後まで視聴してください
              </p>
            </>
          )}

          {isCompleted && (
            <>
              <div className="w-20 h-20 mx-auto mb-6 bg-green-500/20 rounded-full flex items-center justify-center">
                <CheckCircle size={40} className="text-green-500" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">完了！</h3>
              <p className="text-gray-400">
                報酬を獲得しました
              </p>
            </>
          )}
        </div>
      </Modal>
    </>
  );
}

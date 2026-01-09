'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Crown, Check } from 'lucide-react';

interface Plan {
  id: string;
  name: string;
  price: {
    monthly: number;
    yearly: number;
  };
  features: string[];
}

const PREMIUM_PLAN: Plan = {
  id: 'premium',
  name: 'Premium',
  price: {
    monthly: 500,
    yearly: 5000,
  },
  features: [
    '広告非表示',
    'カスタムレビューカラー',
    'ウィッシュリスト無制限',
    '優先サポート',
    '限定バッジ',
  ],
};

export default function SubscriptionCard() {
  const { data: session } = useSession();
  const [selectedPlan, setSelectedPlan] = useState<'MONTHLY' | 'YEARLY'>('MONTHLY');


  const isPremium = session?.user?.isPremium;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4">
          <Crown className="w-8 h-8 text-yellow-500" />
          <h2 className="text-3xl font-bold gradient-text">Premium</h2>
        </div>
        <p className="text-gray-400">
          広告なしで快適なゲームライフを
        </p>
      </div>

      {/* プラン選択 */}
      <div className="flex gap-4 mb-8 justify-center">
        <button
          onClick={() => setSelectedPlan('MONTHLY')}
          className={`px-6 py-3 rounded-lg font-semibold transition ${
            selectedPlan === 'MONTHLY'
              ? 'bg-primary-500 text-white'
              : 'bg-dark-800 text-gray-400 hover:bg-dark-700'
          }`}
        >
          月額 ¥{PREMIUM_PLAN.price.monthly}
        </button>
        <button
          onClick={() => setSelectedPlan('YEARLY')}
          className={`px-6 py-3 rounded-lg font-semibold transition relative ${
            selectedPlan === 'YEARLY'
              ? 'bg-primary-500 text-white'
              : 'bg-dark-800 text-gray-400 hover:bg-dark-700'
          }`}
        >
          年額 ¥{PREMIUM_PLAN.price.yearly}
          <span className="absolute -top-2 -right-2 bg-accent-500 text-white text-xs px-2 py-1 rounded-full">
            2ヶ月お得
          </span>
        </button>
      </div>

      {/* 機能一覧 */}
      <div className="card mb-8">
        <h3 className="text-xl font-bold mb-4">プレミアム機能</h3>
        <ul className="space-y-3">
          {PREMIUM_PLAN.features.map((feature, index) => (
            <li key={index} className="flex items-center gap-3">
              <Check className="w-5 h-5 text-primary-500" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 登録ボタン */}
      {isPremium ? (
        <div className="text-center">
          <div className="inline-flex items-center gap-2 bg-primary-500/20 text-primary-500 px-6 py-3 rounded-lg">
            <Crown className="w-5 h-5" />
            <span className="font-semibold">プレミアム会員</span>
          </div>
          <p className="text-gray-400 mt-4">
            有効期限: {session.user.premiumUntil ? new Date(session.user.premiumUntil).toLocaleDateString('ja-JP') : '-'}
          </p>
        </div>
      ) : (
        <div className="text-center">
          <div className="inline-flex items-center gap-2 bg-dark-800 text-gray-200 px-6 py-3 rounded-lg">
            <span className="font-semibold">プレミアム機能は現在開発中です。</span>
          </div>
          <p className="text-gray-500 text-sm mt-4">今後のアップデートをお楽しみに。</p>
        </div>
      )}
    </div>
  );
}



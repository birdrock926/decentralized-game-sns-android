'use client';

import { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import Card from '@/components/ui/Card';
import Loading from '@/components/ui/Loading';
import { TrendingDown } from 'lucide-react';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface PriceRecord {
  id: string;
  gameId: string;
  platform: string;
  price: string | null;
  priceInCents: number | null;
  currency: string | null;
  isFree: boolean;
  discount: number | null;
  originalPrice: string | null;
  recordedAt: string;
}

interface PriceHistoryChartProps {
  gameId: string;
  platform: string;
  currentPrice?: string;
}

export default function PriceHistoryChart({
  gameId,
  platform,
  currentPrice,
}: PriceHistoryChartProps) {
  const [days, setDays] = useState(30);

  const { data: priceHistory, isLoading } = useQuery<PriceRecord[]>({
    queryKey: ['price-history', gameId, platform, days],
    queryFn: async () => {
      const response = await apiClient.get(
        `/api/games/${platform}/${gameId}/price-history?days=${days}`
      );
      return response.data;
    },
  });

  // 価格を記録（初回アクセス時のみ）
  useEffect(() => {
    if (currentPrice) {
      apiClient.post(`/api/games/${platform}/${gameId}/record-price`).catch((err) => {
        console.error('Failed to record price:', err);
      });
    }
  }, [gameId, platform, currentPrice]);

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex justify-center py-8">
          <Loading size="md" text="価格履歴を読み込み中..." />
        </div>
      </Card>
    );
  }

  if (!priceHistory || priceHistory.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingDown className="text-primary-500" size={24} />
          <h3 className="text-xl font-bold">価格履歴</h3>
        </div>
        <p className="text-gray-400 text-center py-8">
          価格履歴データがありません。今後データが蓄積されます。
        </p>
      </Card>
    );
  }

  // 価格データを抽出（priceInCentsが優先、なければpriceから推測）
  const prices = priceHistory.map((record) => {
    if (record.isFree) return 0;
    if (record.priceInCents) return record.priceInCents / 100;
    // priceから数値を抽出（例: "¥2,050" → 2050）
    if (record.price) {
      const match = record.price.match(/[\d,]+/);
      if (match) {
        return parseFloat(match[0].replace(/,/g, ''));
      }
    }
    return null;
  });

  const labels = priceHistory.map((record) => {
    const date = new Date(record.recordedAt);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  });

  const lowestPrice = Math.min(...prices.filter((p) => p !== null && p > 0) as number[]);
  const highestPrice = Math.max(...prices.filter((p) => p !== null) as number[]);

  const chartData = {
    labels,
    datasets: [
      {
        label: '価格',
        data: prices,
        borderColor: 'rgb(99, 102, 241)',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleFont: {
          size: 14,
        },
        bodyFont: {
          size: 13,
        },
        callbacks: {
          label: function (context: any) {
            const value = context.parsed.y;
            if (value === 0) return '無料';
            return `¥${value.toLocaleString()}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function (value: any) {
            if (value === 0) return '無料';
            return `¥${value.toLocaleString()}`;
          },
          color: '#9ca3af',
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      },
      x: {
        ticks: {
          color: '#9ca3af',
        },
        grid: {
          display: false,
        },
      },
    },
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <TrendingDown className="text-primary-500" size={24} />
          <h3 className="text-xl font-bold">価格履歴</h3>
        </div>
        <div className="flex gap-2">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                days === d
                  ? 'bg-primary-500 text-white'
                  : 'bg-dark-700 text-gray-400 hover:bg-dark-600'
              }`}
            >
              {d}日
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="p-3 bg-dark-900/50 rounded-lg">
          <p className="text-sm text-gray-400 mb-1">最安値</p>
          <p className="text-xl font-bold text-green-400">
            {lowestPrice === Infinity ? 'N/A' : `¥${lowestPrice.toLocaleString()}`}
          </p>
        </div>
        <div className="p-3 bg-dark-900/50 rounded-lg">
          <p className="text-sm text-gray-400 mb-1">最高値</p>
          <p className="text-xl font-bold text-red-400">
            {highestPrice === -Infinity ? 'N/A' : `¥${highestPrice.toLocaleString()}`}
          </p>
        </div>
      </div>

      <div className="h-64">
        <Line data={chartData} options={options} />
      </div>
    </Card>
  );
}

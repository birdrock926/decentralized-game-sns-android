'use client';

import { useEffect, useState, useCallback } from 'react';
import { ThumbsUp, ThumbsDown, Clock, MessageSquare } from 'lucide-react';
import Card from '@/components/ui/Card';
import { SteamClient, SteamReview } from '@/lib/steam-client';

interface SteamReviewsProps {
  gameId: string;
  platform: string;
}

export default function SteamReviews({ gameId, platform }: SteamReviewsProps) {
  const [reviews, setReviews] = useState<{ positive: SteamReview[]; negative: SteamReview[] }>({
    positive: [],
    negative: [],
  });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState<{ positive: boolean; negative: boolean }>({
    positive: false,
    negative: false,
  });
  const [expandedReviews, setExpandedReviews] = useState<Set<string>>(new Set());
  const [hasMoreReviews, setHasMoreReviews] = useState<{ positive: boolean; negative: boolean }>({
    positive: true,
    negative: true,
  });

  // ブラウザの言語を取得
  const getLanguage = (): string => {
    if (typeof window === 'undefined') return 'japanese';

    const browserLang = navigator.language || 'ja';
    // Steam APIの言語コードに変換（例: ja-JP -> japanese, en-US -> english）
    const langMap: Record<string, string> = {
      'ja': 'japanese',
      'ja-JP': 'japanese',
      'en': 'english',
      'en-US': 'english',
      'en-GB': 'english',
      'zh': 'schinese',
      'zh-CN': 'schinese',
      'zh-TW': 'tchinese',
      'zh-HK': 'tchinese',
      'ko': 'koreana',
      'ko-KR': 'koreana',
      'es': 'spanish',
      'fr': 'french',
      'de': 'german',
      'it': 'italian',
      'pt': 'portuguese',
      'ru': 'russian',
    };

    return langMap[browserLang] || langMap[browserLang.split('-')[0]] || 'english';
  };

  const fetchReviews = useCallback(async (count: number = 3) => {
    if (platform !== 'steam') return;

    try {
      setLoading(true);
      const language = getLanguage();
      // クライアント側から直接Steam APIを呼び出し
      const reviewsData = await SteamClient.getTopReviews(gameId, count, language);
      setReviews(reviewsData);

      // 取得したレビュー数が要求数より少ない場合、これ以上ないと判断
      setHasMoreReviews({
        positive: reviewsData.positive.length >= count,
        negative: reviewsData.negative.length >= count,
      });
    } catch (error) {
      console.error('Error fetching Steam reviews:', error);
    } finally {
      setLoading(false);
    }
  }, [gameId, platform]);

  const loadMoreReviews = async (type: 'positive' | 'negative') => {
    if (platform !== 'steam') return;

    try {
      setLoadingMore({ ...loadingMore, [type]: true });
      const language = getLanguage();
      const currentCount = reviews[type].length;
      const newCount = currentCount + 5; // 5件ずつ追加で読み込み

      // クライアント側から直接Steam APIを呼び出し
      const reviewsData = await SteamClient.getTopReviews(gameId, newCount, language);

      setReviews((prev) => ({
        ...prev,
        [type]: reviewsData[type],
      }));

      // 取得したレビュー数が要求数より少ない場合、これ以上ないと判断
      setHasMoreReviews((prev) => ({
        ...prev,
        [type]: reviewsData[type].length >= newCount,
      }));
    } catch (error) {
      console.error(`Error loading more ${type} reviews:`, error);
    } finally {
      setLoadingMore({ ...loadingMore, [type]: false });
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const formatPlaytime = (minutes: number): string => {
    if (minutes < 60) {
      return `${minutes}分`;
    }
    const hours = Math.floor(minutes / 60);
    if (hours < 100) {
      return `${hours}時間`;
    }
    return `${hours.toLocaleString()}時間`;
  };

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const toggleExpanded = (reviewId: string) => {
    setExpandedReviews((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(reviewId)) {
        newSet.delete(reviewId);
      } else {
        newSet.add(reviewId);
      }
      return newSet;
    });
  };

  const renderReview = (review: SteamReview, isPositive: boolean) => {
    const isExpanded = expandedReviews.has(review.recommendationid);
    const isLongReview = review.review.length > 300;
    const displayText = isExpanded || !isLongReview ? review.review : review.review.slice(0, 300) + '...';
    const borderColor = isPositive ? 'border-green-500' : 'border-red-500';

    return (
      <Card
        key={review.recommendationid}
        className={`p-4 mb-4 border-l-4 ${borderColor}`}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            {isPositive ? (
              <ThumbsUp className="text-green-500" size={20} />
            ) : (
              <ThumbsDown className="text-red-500" size={20} />
            )}
            <span className="font-semibold text-sm">
              {isPositive ? 'おすすめ' : 'おすすめしない'}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <div className="flex items-center gap-1">
              <Clock size={14} />
              <span>{formatPlaytime(review.author.playtime_forever)}</span>
            </div>
            <div className="flex items-center gap-1">
              <ThumbsUp size={14} />
              <span>{review.votes_up}</span>
            </div>
            {review.comment_count > 0 && (
              <div className="flex items-center gap-1">
                <MessageSquare size={14} />
                <span>{review.comment_count}</span>
              </div>
            )}
          </div>
        </div>

        <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap mb-2">
          {displayText}
        </p>

        {isLongReview && (
          <button
            onClick={() => toggleExpanded(review.recommendationid)}
            className="text-primary-400 hover:text-primary-300 text-sm font-medium"
          >
            {isExpanded ? '折りたたむ' : 'もっと見る'}
          </button>
        )}

        <div className="mt-3 pt-3 border-t border-dark-700 text-xs text-gray-500">
          投稿日: {formatDate(review.timestamp_created)}
          {review.timestamp_updated !== review.timestamp_created && (
            <span className="ml-2">(更新済み)</span>
          )}
        </div>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-32 bg-dark-800 animate-pulse rounded-lg" />
        <div className="h-32 bg-dark-800 animate-pulse rounded-lg" />
        <div className="h-32 bg-dark-800 animate-pulse rounded-lg" />
      </div>
    );
  }

  if (reviews.positive.length === 0 && reviews.negative.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        <p>Steamストアレビューがありません</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {reviews.positive.length > 0 && (
        <div>
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <ThumbsUp className="text-green-500" size={20} />
            好評なレビュー
          </h3>
          {reviews.positive.map((review) => renderReview(review, true))}
          {hasMoreReviews.positive && (
            <div className="text-center mt-4">
              <button
                onClick={() => loadMoreReviews('positive')}
                disabled={loadingMore.positive}
                className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-800 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
              >
                {loadingMore.positive ? '読み込み中...' : 'もっと読み込む'}
              </button>
            </div>
          )}
        </div>
      )}

      {reviews.negative.length > 0 && (
        <div>
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <ThumbsDown className="text-red-500" size={20} />
            不評なレビュー
          </h3>
          {reviews.negative.map((review) => renderReview(review, false))}
          {hasMoreReviews.negative && (
            <div className="text-center mt-4">
              <button
                onClick={() => loadMoreReviews('negative')}
                disabled={loadingMore.negative}
                className="px-6 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-800 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
              >
                {loadingMore.negative ? '読み込み中...' : 'もっと読み込む'}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="text-center text-sm text-gray-500 mt-6">
        <p>これらのレビューはSteam ストアから直接取得されています</p>
        <p className="text-xs mt-1">お使いの言語設定に基づいてフィルタリングされています</p>
      </div>
    </div>
  );
}

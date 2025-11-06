'use client';

import { useEffect, useState } from 'react';
import { ThumbsUp, ThumbsDown, Clock, MessageSquare } from 'lucide-react';
import Card from '@/components/ui/Card';
import { SteamReview } from '@/lib/steam-client';
import axios from 'axios';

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
  const [expandedReviews, setExpandedReviews] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchReviews = async () => {
      if (platform !== 'steam') return;

      try {
        setLoading(true);
        const response = await axios.get(`/api/games/steam/${gameId}/reviews`);
        setReviews(response.data);
      } catch (error) {
        console.error('Error fetching Steam reviews:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [gameId, platform]);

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
        </div>
      )}

      {reviews.negative.length > 0 && (
        <div>
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <ThumbsDown className="text-red-500" size={20} />
            不評なレビュー
          </h3>
          {reviews.negative.map((review) => renderReview(review, false))}
        </div>
      )}

      <div className="text-center text-sm text-gray-500 mt-6">
        <p>これらのレビューはSteam ストアから取得されています</p>
      </div>
    </div>
  );
}

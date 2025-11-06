/**
 * クライアント側 or Server Component用のSteam APIクライアント
 * API Routeを経由せず直接Steam APIを呼び出す
 */

import axios from 'axios';

interface SteamGameDetails {
  appid: number;
  name: string;
  type: string;
  short_description?: string;
  header_image?: string;
  developers?: string[];
  publishers?: string[];
  price_overview?: {
    final_formatted: string;
  };
  release_date?: {
    date: string;
  };
  genres?: Array<{ description: string }>;
}

interface SteamPlayerCount {
  player_count: number;
}

interface SteamReviewSummary {
  review_score: number; // 1-10
  review_score_desc: string; // "Overwhelmingly Positive", "Very Positive", etc.
  total_positive: number;
  total_negative: number;
  total_reviews: number;
}

export interface ReviewData {
  score: number; // 1-10
  scoreDescription: string;
  totalPositive: number;
  totalNegative: number;
  totalReviews: number;
  positivePercentage: number;
}

export interface SteamReview {
  recommendationid: string;
  author: {
    steamid: string;
    playtime_forever: number; // minutes
    playtime_at_review: number; // minutes
  };
  language: string;
  review: string; // review text
  voted_up: boolean; // true = positive, false = negative
  votes_up: number; // helpful votes
  votes_funny: number;
  weighted_vote_score: string;
  comment_count: number;
  timestamp_created: number;
  timestamp_updated: number;
}

export interface SteamReviewsResponse {
  success: number;
  query_summary: SteamReviewSummary;
  reviews: SteamReview[];
  cursor?: string;
}

export interface GameData {
  id: string;
  platform: 'steam' | 'itch';
  name: string;
  description?: string;
  image?: string;
  currentPlayers?: number;
  peakPlayers?: number;
  price?: string;
  releaseDate?: string;
  developer?: string;
  publisher?: string;
  genres?: string[];
  storeUrl?: string;
  reviews?: ReviewData;
}

export class SteamClient {
  /**
   * ブラウザ言語を取得してSteam言語コードに変換
   */
  private static getBrowserLanguage(): string {
    if (typeof window !== 'undefined') {
      const lang = navigator.language.toLowerCase();
      if (lang.startsWith('ja')) return 'japanese';
      if (lang.startsWith('ko')) return 'korean';
      if (lang.startsWith('zh-cn')) return 'schinese';
      if (lang.startsWith('zh-tw') || lang.startsWith('zh-hk')) return 'tchinese';
      if (lang.startsWith('fr')) return 'french';
      if (lang.startsWith('de')) return 'german';
      if (lang.startsWith('es')) return 'spanish';
      if (lang.startsWith('pt')) return 'portuguese';
      if (lang.startsWith('ru')) return 'russian';
      if (lang.startsWith('en')) return 'english';
    }
    return 'japanese';
  }

  /**
   * Accept-Languageヘッダーから言語を取得（Server Component用）
   */
  private static parseAcceptLanguage(acceptLanguageHeader?: string): string {
    if (!acceptLanguageHeader) return 'japanese';

    const lang = acceptLanguageHeader.split(',')[0].split(';')[0].toLowerCase();
    if (lang.startsWith('ja')) return 'japanese';
    if (lang.startsWith('ko')) return 'korean';
    if (lang.startsWith('zh-cn')) return 'schinese';
    if (lang.startsWith('zh-tw') || lang.startsWith('zh-hk')) return 'tchinese';
    if (lang.startsWith('fr')) return 'french';
    if (lang.startsWith('de')) return 'german';
    if (lang.startsWith('es')) return 'spanish';
    if (lang.startsWith('pt')) return 'portuguese';
    if (lang.startsWith('ru')) return 'russian';
    if (lang.startsWith('en')) return 'english';

    return 'japanese';
  }

  /**
   * 現在のプレイヤー数を取得
   */
  static async getPlayerCount(appId: string): Promise<number | null> {
    try {
      const response = await axios.get<{ response: SteamPlayerCount }>(
        `https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${appId}`
      );
      return response.data.response.player_count;
    } catch (error) {
      console.error('Error fetching Steam player count:', error);
      return null;
    }
  }

  /**
   * レビュー情報を取得
   */
  static async getReviewSummary(appId: string): Promise<ReviewData | null> {
    try {
      const response = await axios.get<{
        success: number;
        query_summary: SteamReviewSummary;
      }>(`https://store.steampowered.com/appreviews/${appId}?json=1&num_per_page=0`);

      if (!response.data.success || !response.data.query_summary) {
        return null;
      }

      const summary = response.data.query_summary;
      const totalReviews = summary.total_reviews;
      const totalPositive = summary.total_positive;

      return {
        score: summary.review_score,
        scoreDescription: summary.review_score_desc,
        totalPositive: summary.total_positive,
        totalNegative: summary.total_negative,
        totalReviews: totalReviews,
        positivePercentage:
          totalReviews > 0 ? Math.round((totalPositive / totalReviews) * 100) : 0,
      };
    } catch (error) {
      console.error('Error fetching Steam review summary:', error);
      return null;
    }
  }

  /**
   * 個別レビューを取得
   * @param appId Steam App ID
   * @param reviewType 'positive' | 'negative' | 'all'
   * @param numPerPage 取得するレビュー数（デフォルト: 10）
   * @param language 言語フィルター（デフォルト: 'all'）
   */
  static async getReviews(
    appId: string,
    reviewType: 'positive' | 'negative' | 'all' = 'all',
    numPerPage: number = 10,
    language: string = 'all'
  ): Promise<SteamReview[]> {
    try {
      const params = new URLSearchParams({
        json: '1',
        num_per_page: numPerPage.toString(),
        filter: 'recent',
        language: language,
        purchase_type: 'all',
      });

      // review_typeパラメータでpositive/negativeをフィルタ
      if (reviewType !== 'all') {
        params.append('review_type', reviewType);
      }

      const response = await axios.get<SteamReviewsResponse>(
        `https://store.steampowered.com/appreviews/${appId}?${params.toString()}`
      );

      if (!response.data.success || !response.data.reviews) {
        return [];
      }

      return response.data.reviews;
    } catch (error) {
      console.error('Error fetching Steam reviews:', error);
      return [];
    }
  }

  /**
   * トップレビューを取得（positive/negativeそれぞれ上位を取得）
   * @param appId Steam App ID
   * @param count 各カテゴリーから取得する数（デフォルト: 3）
   * @param language 言語フィルター（デフォルト: 'all'）
   */
  static async getTopReviews(
    appId: string,
    count: number = 3,
    language: string = 'all'
  ): Promise<{ positive: SteamReview[]; negative: SteamReview[] }> {
    try {
      const [positiveReviews, negativeReviews] = await Promise.all([
        this.getReviews(appId, 'positive', count, language),
        this.getReviews(appId, 'negative', count, language),
      ]);

      return {
        positive: positiveReviews,
        negative: negativeReviews,
      };
    } catch (error) {
      console.error('Error fetching top Steam reviews:', error);
      return { positive: [], negative: [] };
    }
  }

  /**
   * ゲーム詳細情報を取得
   */
  static async getGameDetails(
    appId: string,
    acceptLanguage?: string
  ): Promise<GameData | null> {
    try {
      // クライアント側ならブラウザ言語、サーバー側ならAccept-Language
      const language = acceptLanguage
        ? this.parseAcceptLanguage(acceptLanguage)
        : this.getBrowserLanguage();

      const [detailsResponse, playerCount, reviews] = await Promise.all([
        axios.get(
          `https://store.steampowered.com/api/appdetails?appids=${appId}&l=${language}`
        ),
        this.getPlayerCount(appId),
        this.getReviewSummary(appId),
      ]);

      const gameData = detailsResponse.data[appId];

      if (!gameData || !gameData.success) {
        return null;
      }

      const data: SteamGameDetails = gameData.data;

      return {
        id: appId,
        platform: 'steam',
        name: data.name,
        description: data.short_description,
        image: data.header_image,
        currentPlayers: playerCount || undefined,
        price: data.price_overview?.final_formatted,
        releaseDate: data.release_date?.date,
        developer: data.developers?.[0],
        publisher: data.publishers?.[0],
        genres: data.genres?.map((g) => g.description),
        storeUrl: `https://store.steampowered.com/app/${appId}`,
        reviews: reviews || undefined,
      };
    } catch (error) {
      console.error('Error fetching Steam game details:', error);
      return null;
    }
  }

  /**
   * ゲーム検索
   */
  static async searchGames(query: string, limit: number = 10): Promise<GameData[]> {
    try {
      const language = this.getBrowserLanguage();
      const response = await axios.get(
        `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(
          query
        )}&l=${language}&cc=JP`
      );

      const items = response.data.items?.slice(0, limit) || [];

      return items.map((item: any) => ({
        id: item.id.toString(),
        platform: 'steam' as const,
        name: item.name,
        image: item.tiny_image,
        price: item.price?.final_formatted,
      }));
    } catch (error) {
      console.error('Steam search error:', error);
      return [];
    }
  }

  /**
   * 複数ゲームをバッチ取得
   */
  static async batchGetGames(
    gameIds: string[],
    acceptLanguage?: string
  ): Promise<GameData[]> {
    const results = await Promise.all(
      gameIds.map((id) => this.getGameDetails(id, acceptLanguage))
    );

    return results.filter((game): game is GameData => game !== null);
  }
}

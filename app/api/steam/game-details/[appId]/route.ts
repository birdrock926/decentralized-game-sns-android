/**
 * Steam ゲーム詳細 API プロキシ
 * CORS問題を回避するためにサーバー側でSteam APIを呼び出す
 */

import { NextRequest, NextResponse } from 'next/server';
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

export async function GET(
  request: NextRequest,
  { params }: { params: { appId: string } }
) {
  const appId = params.appId;
  const searchParams = request.nextUrl.searchParams;
  const language = searchParams.get('language') || 'japanese';

  try {
    // 並列で3つのAPIを呼び出す
    const [detailsResponse, playerCountResponse, reviewsResponse] = await Promise.all([
      axios.get(
        `https://store.steampowered.com/api/appdetails?appids=${appId}&l=${language}`
      ),
      axios
        .get(
          `https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${appId}`
        )
        .catch(() => null),
      axios
        .get(`https://store.steampowered.com/appreviews/${appId}?json=1&num_per_page=0`)
        .catch(() => null),
    ]);

    const gameData = detailsResponse.data[appId];

    if (!gameData || !gameData.success) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 });
    }

    const data: SteamGameDetails = gameData.data;

    // プレイヤー数
    let playerCount: number | undefined;
    if (playerCountResponse?.data?.response?.player_count) {
      playerCount = playerCountResponse.data.response.player_count;
    }

    // レビュー情報
    let reviews: any = undefined;
    if (reviewsResponse?.data?.success && reviewsResponse?.data?.query_summary) {
      const summary = reviewsResponse.data.query_summary;
      const totalReviews = summary.total_reviews;
      const totalPositive = summary.total_positive;

      reviews = {
        score: summary.review_score,
        scoreDescription: summary.review_score_desc,
        totalPositive: summary.total_positive,
        totalNegative: summary.total_negative,
        totalReviews: totalReviews,
        positivePercentage:
          totalReviews > 0 ? Math.round((totalPositive / totalReviews) * 100) : 0,
      };
    }

    const result = {
      id: appId,
      platform: 'steam',
      name: data.name,
      description: data.short_description,
      image: data.header_image,
      currentPlayers: playerCount,
      price: data.price_overview?.final_formatted,
      releaseDate: data.release_date?.date,
      developer: data.developers?.[0],
      publisher: data.publishers?.[0],
      genres: data.genres?.map((g) => g.description),
      storeUrl: `https://store.steampowered.com/app/${appId}`,
      reviews: reviews,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching Steam game details:', error);
    return NextResponse.json(
      { error: 'Failed to fetch game details' },
      { status: 500 }
    );
  }
}

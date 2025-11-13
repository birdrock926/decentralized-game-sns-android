/**
 * Steam レビュー API プロキシ
 * CORS問題を回避するためにサーバー側でSteam APIを呼び出す
 */

import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

export async function GET(
  request: NextRequest,
  { params }: { params: { appId: string } }
) {
  const appId = params.appId;
  const searchParams = request.nextUrl.searchParams;
  const reviewType = searchParams.get('reviewType') || 'all';
  const numPerPage = parseInt(searchParams.get('numPerPage') || '10');
  const language = searchParams.get('language') || 'all';

  try {
    const apiParams = new URLSearchParams({
      json: '1',
      num_per_page: numPerPage.toString(),
      filter: 'recent',
      language: language,
      purchase_type: 'all',
    });

    // review_typeパラメータでpositive/negativeをフィルタ
    if (reviewType !== 'all') {
      apiParams.append('review_type', reviewType);
    }

    const response = await axios.get(
      `https://store.steampowered.com/appreviews/${appId}?${apiParams.toString()}`
    );

    if (!response.data.success) {
      return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 404 });
    }

    return NextResponse.json({
      success: response.data.success,
      reviews: response.data.reviews || [],
      cursor: response.data.cursor,
    });
  } catch (error) {
    console.error('Error fetching Steam reviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}

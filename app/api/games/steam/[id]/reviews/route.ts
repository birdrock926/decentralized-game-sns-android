import { NextRequest, NextResponse } from 'next/server';
import { SteamClient } from '@/lib/steam-client';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const searchParams = request.nextUrl.searchParams;

    // クエリパラメータから取得数と言語を取得
    const count = parseInt(searchParams.get('count') || '3', 10);
    const language = searchParams.get('language') || 'all';

    // トップレビューを取得（言語フィルター付き）
    const topReviews = await SteamClient.getTopReviews(id, count, language);

    return NextResponse.json(topReviews);
  } catch (error) {
    console.error('Error fetching Steam reviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}

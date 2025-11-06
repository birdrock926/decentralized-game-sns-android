import { NextRequest, NextResponse } from 'next/server';
import { SteamClient } from '@/lib/steam-client';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // トップレビューを取得（positive 3件、negative 3件）
    const topReviews = await SteamClient.getTopReviews(id, 3);

    return NextResponse.json(topReviews);
  } catch (error) {
    console.error('Error fetching Steam reviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}

/**
 * Steam ゲーム検索 API プロキシ
 * CORS問題を回避するためにサーバー側でSteam APIを呼び出す
 */

import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('query');
  const limit = parseInt(searchParams.get('limit') || '10');
  const language = searchParams.get('language') || 'japanese';

  if (!query) {
    return NextResponse.json(
      { error: 'Query parameter is required' },
      { status: 400 }
    );
  }

  try {
    const response = await axios.get(
      `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(
        query
      )}&l=${language}&cc=JP`
    );

    const items = response.data.items?.slice(0, limit) || [];

    const games = items.map((item: any) => ({
      id: item.id.toString(),
      platform: 'steam' as const,
      name: item.name,
      image: item.tiny_image,
      price: item.price?.final_formatted,
    }));

    return NextResponse.json(games);
  } catch (error) {
    console.error('Steam search error:', error);
    return NextResponse.json(
      { error: 'Failed to search Steam games' },
      { status: 500 }
    );
  }
}

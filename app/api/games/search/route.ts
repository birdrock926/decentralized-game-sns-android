import { NextRequest, NextResponse } from 'next/server';
import { GameAPIService } from '@/lib/game-api';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!query) {
      return NextResponse.json({ error: 'Query parameter is required' }, { status: 400 });
    }

    const games = await GameAPIService.searchGames(query, limit);

    return NextResponse.json(games);
  } catch (error) {
    console.error('Game search error:', error);
    return NextResponse.json({ error: 'Failed to search games' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * GET /api/trending-games
 * Returns list of trending game IDs sorted by rank
 */
export async function GET(request: NextRequest) {
  try {
    const trendingGames = await prisma.trendingGame.findMany({
      orderBy: {
        rank: 'asc',
      },
      select: {
        gameId: true,
        rank: true,
        playerCount: true,
        gameName: true,
        gameImage: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(trendingGames);
  } catch (error) {
    console.error('Get trending games error:', error);
    return NextResponse.json({ error: 'Failed to fetch trending games' }, { status: 500 });
  }
}

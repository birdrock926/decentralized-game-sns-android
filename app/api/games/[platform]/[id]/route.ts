import { NextRequest, NextResponse } from 'next/server';
import { GameAPIService } from '@/lib/game-api';

export async function GET(
  request: NextRequest,
  { params }: { params: { platform: string; id: string } }
) {
  try {
    const { platform, id } = params;

    if (platform !== 'steam' && platform !== 'itch') {
      return NextResponse.json({ error: 'Invalid platform' }, { status: 400 });
    }

    // Get language from Accept-Language header
    const acceptLanguage = request.headers.get('accept-language') || 'ja';

    const game = await GameAPIService.getGameDetails(id, platform, acceptLanguage);

    if (!game) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 });
    }

    return NextResponse.json(game);
  } catch (error) {
    console.error('Game details error:', error);
    return NextResponse.json({ error: 'Failed to fetch game details' }, { status: 500 });
  }
}

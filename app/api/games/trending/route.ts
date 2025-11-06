import { NextRequest, NextResponse } from 'next/server';
import { GameAPIService } from '@/lib/game-api';

// Popular game IDs on Steam
const POPULAR_GAME_IDS = [
  '730',   // CS2
  '570',   // Dota 2
  '440',   // TF2
  '1172470', // Apex Legends
  '1245620', // Elden Ring
  '271590',  // GTA V
  '1938090', // Call of Duty
  '252490',  // Rust
  '578080',  // PUBG
  '2357570', // Helldivers 2
];

export async function GET(request: NextRequest) {
  try {
    const gamesData = POPULAR_GAME_IDS.map(id => ({
      id,
      platform: 'steam' as const,
    }));

    // Get language from Accept-Language header
    const acceptLanguage = request.headers.get('accept-language') || 'ja';

    const games = await GameAPIService.batchGetGames(gamesData, acceptLanguage);

    // Sort by current players (descending)
    const sorted = games.sort((a, b) => {
      const aPlayers = a.currentPlayers || 0;
      const bPlayers = b.currentPlayers || 0;
      return bPlayers - aPlayers;
    });

    return NextResponse.json(sorted.slice(0, 9));
  } catch (error) {
    console.error('Trending games error:', error);
    return NextResponse.json({ error: 'Failed to fetch trending games' }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';
export const revalidate = 300; // Revalidate every 5 minutes

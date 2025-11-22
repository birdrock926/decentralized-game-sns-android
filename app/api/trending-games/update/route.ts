import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * Fetch popular games from Steam Spy API
 * Returns list of game IDs from games that are currently popular
 */
async function fetchPopularGameIds(): Promise<string[]> {
  try {
    // Steam Spy APIから過去2週間の人気ゲームTop 100を取得
    const response = await fetch('https://steamspy.com/api.php?request=top100in2weeks', {
      next: { revalidate: 0 },
    });

    if (!response.ok) {
      console.error('Steam Spy API request failed:', response.status);
      return [];
    }

    const data = await response.json();

    // Steam Spyのレスポンスはオブジェクト形式: { "appid": { data }, ... }
    const gameIds = Object.keys(data).filter((id) => {
      const game = data[id];
      // 有効なゲームのみフィルター（データが存在し、名前がある）
      return game && game.name && id !== '0';
    });

    console.log(`Fetched ${gameIds.length} popular games from Steam Spy`);
    return gameIds;
  } catch (error) {
    console.error('Error fetching from Steam Spy:', error);
    return [];
  }
}

/**
 * Fetch player count from Steam API
 */
async function fetchPlayerCount(appId: string): Promise<number | null> {
  try {
    const response = await fetch(
      `https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${appId}`,
      { next: { revalidate: 0 } }
    );
    const data = await response.json();
    return data.response?.player_count || null;
  } catch (error) {
    console.error(`Error fetching player count for ${appId}:`, error);
    return null;
  }
}

/**
 * Fetch basic game info from Steam Store API
 */
async function fetchGameInfo(appId: string): Promise<{ name: string; image: string } | null> {
  try {
    const response = await fetch(
      `https://store.steampowered.com/api/appdetails?appids=${appId}&l=japanese`,
      { next: { revalidate: 0 } }
    );
    const data = await response.json();
    const gameData = data[appId];

    if (!gameData?.success || !gameData.data) {
      return null;
    }

    return {
      name: gameData.data.name,
      image: gameData.data.header_image,
    };
  } catch (error) {
    console.error(`Error fetching game info for ${appId}:`, error);
    return null;
  }
}

/**
 * POST /api/trending-games/update
 * Updates the trending games list
 * Protected by secret key
 */
export async function POST(request: NextRequest) {
  try {
    // Authentication using secret key from environment variable
    const authHeader = request.headers.get('authorization');
    const expectedSecret = process.env.CRON_SECRET;

    // Fail if CRON_SECRET is not configured
    if (!expectedSecret) {
      console.error('CRON_SECRET is not configured. Please set it in your .env file.');
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    if (authHeader !== `Bearer ${expectedSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('Starting trending games update...');

    // Step 1: Fetch popular game IDs from Steam Spy
    const popularGameIds = await fetchPopularGameIds();

    if (popularGameIds.length === 0) {
      return NextResponse.json(
        { error: 'Failed to fetch popular games from Steam Spy' },
        { status: 500 }
      );
    }

    console.log(`Checking player counts for ${popularGameIds.length} games...`);

    // Step 2: Fetch player counts for all games in batches
    const batchSize = 10;
    const gamesWithPlayerCount: Array<{
      gameId: string;
      playerCount: number;
      name?: string;
      image?: string;
    }> = [];

    // Process in batches
    for (let i = 0; i < popularGameIds.length; i += batchSize) {
      const batch = popularGameIds.slice(i, i + batchSize);
      const results = await Promise.all(
        batch.map(async (gameId) => {
          const [playerCount, gameInfo] = await Promise.all([
            fetchPlayerCount(gameId),
            fetchGameInfo(gameId),
          ]);

          return {
            gameId,
            playerCount: playerCount || 0,
            name: gameInfo?.name,
            image: gameInfo?.image,
          };
        })
      );

      gamesWithPlayerCount.push(...results);

      // Small delay between batches to be respectful to Steam API
      if (i + batchSize < popularGameIds.length) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    // Sort by player count and take top 30
    const topGames = gamesWithPlayerCount
      .filter((game) => game.playerCount > 0) // Only include games with active players
      .sort((a, b) => b.playerCount - a.playerCount)
      .slice(0, 30);

    console.log(`Found ${topGames.length} trending games`);

    // Update database in transaction
    await prisma.$transaction(async (tx) => {
      // Delete all existing trending games
      await tx.trendingGame.deleteMany();

      // Insert new trending games
      for (let i = 0; i < topGames.length; i++) {
        const game = topGames[i];
        await tx.trendingGame.create({
          data: {
            gameId: game.gameId,
            rank: i + 1,
            playerCount: game.playerCount,
            gameName: game.name,
            gameImage: game.image,
          },
        });
      }
    });

    console.log('Trending games updated successfully');

    return NextResponse.json({
      success: true,
      message: 'Trending games updated',
      count: topGames.length,
      topGames: topGames.map((g) => ({
        gameId: g.gameId,
        name: g.name,
        playerCount: g.playerCount,
      })),
    });
  } catch (error) {
    console.error('Update trending games error:', error);
    return NextResponse.json({ error: 'Failed to update trending games' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// Popular Steam games list (100+ games to check)
const POPULAR_GAME_IDS = [
  // Top multiplayer games
  '730',     // CS2
  '570',     // Dota 2
  '440',     // TF2
  '578080',  // PUBG
  '1172470', // Apex Legends
  '252490',  // Rust
  '359550',  // Rainbow Six Siege
  '107410',  // Arma 3
  '221100',  // DayZ
  '413150',  // Stardew Valley
  '1938090', // Call of Duty
  '2357570', // Helldivers 2
  '2519060', // Smite 2
  '394360',  // Hearts of Iron IV
  '304930',  // Unturned
  '251570',  // 7 Days to Die
  '346110',  // ARK: Survival Evolved

  // Popular single-player / story games
  '1245620', // Elden Ring
  '271590',  // GTA V
  '1086940', // Baldur's Gate 3
  '1966720', // Starfield
  '2358720', // Black Myth: Wukong
  '1174180', // Red Dead Redemption 2
  '292030',  // The Witcher 3
  '489830',  // The Elder Scrolls V: Skyrim SE
  '22380',   // Fallout 3
  '22370',   // Fallout 4
  '203160',  // Tomb Raider
  '400',     // Portal
  '620',     // Portal 2
  '1888930', // Metaphor: ReFantazio
  '2050650', // Persona 3 Reload
  '1293830', // Forza Horizon 4
  '1551360', // Forza Horizon 5

  // Survival / Crafting
  '1623730', // Palworld
  '304050',  // Dead by Daylight
  '1259420', // Lethal Company
  '230410',  // Warframe
  '427520',  // Factorio
  '892970',  // Valheim
  '1203220', // Naraka: Bladepoint
  '1942280', // Soulmask

  // Horror
  '2933210', // Phasmophobia
  '2602970', // Resident Evil 4
  '418370',  // Resident Evil 7
  '952060',  // Resident Evil 2
  '221910',  // The Forest
  '1326470', // Sons of the Forest

  // FPS / Shooter
  '1716740', // Titanfall 2
  '70',      // Half-Life
  '220',     // Half-Life 2
  '240',     // CS:Source
  '1774580', // Unturned
  '1938090', // Call of Duty: Modern Warfare II
  '2519060', // Delta Force

  // RPG / JRPG
  '1817070', // Marvel Rivals
  '1675200', // Persona 5 Royal
  '1426210', // It Takes Two
  '1237970', // Titanfall 2
  '2369390', // Zenless Zone Zero
  '1690020', // STAR WARS Jedi: Survivor
  '1938010', // Hogwarts Legacy

  // Strategy
  '1158310', // Crusader Kings III
  '255710',  // Cities: Skylines
  '281990',  // Stellaris
  '236850',  // Europa Universalis IV

  // Indie favorites
  '367520',  // Hollow Knight
  '646570',  // Slay the Spire
  '105600',  // Terraria
  '524220',  // NieR:Automata
  '1817230', // Hades II
  '1091500', // Cyberpunk 2077
  '1938090', // Call of Duty: MW2

  // Racing
  '1551360', // Forza Horizon 5
  '2195250', // EA SPORTS F1 24
  '805550',  // Assetto Corsa Competizione

  // Fighting
  '1778820', // Street Fighter 6
  '1384160', // TEKKEN 8
  '1456840', // Guilty Gear -Strive-

  // Sports
  '2195250', // EA SPORTS FC 25
  '2456740', // NBA 2K25

  // Battle Royale / Extraction
  '1966720', // Escape from Tarkov (placeholder)
  '1938090', // Warzone
  '1517290', // Battlefield 2042

  // MOBA
  '570',     // Dota 2

  // Simulation
  '648800',  // Raft
  '223750',  // DCS World
  '548430',  // Deep Rock Galactic

  // New releases / trending
  '2668080', // Once Human
  '2050650', // Persona 3 Reload
  '2679460', // Content Warning
  '2050650', // Persona 3 Reload
];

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
    // Simple authentication using secret key
    const authHeader = request.headers.get('authorization');
    const expectedSecret = process.env.TRENDING_UPDATE_SECRET || 'change-me-in-production';

    if (authHeader !== `Bearer ${expectedSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('Starting trending games update...');

    // Fetch player counts for all games in parallel (with batching to avoid rate limits)
    const batchSize = 10;
    const gamesWithPlayerCount: Array<{
      gameId: string;
      playerCount: number;
      name?: string;
      image?: string;
    }> = [];

    // Process in batches
    for (let i = 0; i < POPULAR_GAME_IDS.length; i += batchSize) {
      const batch = POPULAR_GAME_IDS.slice(i, i + batchSize);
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
      if (i + batchSize < POPULAR_GAME_IDS.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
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

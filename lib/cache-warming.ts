/**
 * Cache Warming Service
 *
 * 人気ゲームを定期的に自動キャッシュして、ユーザーリクエスト時の
 * データベース負荷とレスポンス時間を削減する
 */

import { GameAPIService } from './game-api';
import { prisma } from './prisma';

/**
 * Steam トレンドゲーム上位100のApp ID
 * 実際の運用では、Steam Spy APIやSteamChartsから動的に取得
 */
const POPULAR_STEAM_GAMES = [
  '730',    // Counter-Strike 2
  '570',    // Dota 2
  '440',    // Team Fortress 2
  '1172470', // Apex Legends
  '271590',  // Grand Theft Auto V
  '1938090', // Call of Duty
  '252490',  // Rust
  '945360',  // Among Us
  '1569040', // Elden Ring
  '1245620', // Elden Ring
  '2357570', // Banana
  '2519060', // Deadlock
  '1628350', // Ready or Not
  '1086940', // Baldur's Gate 3
  '2195250', // Diablo IV
  '2399830', // Delta Force
  '444090',  // Payday 2
  '413150',  // Stardew Valley
  '1966720', // Starfield
  '2358720', // Black Myth: Wukong
  // ... 最大100-200ゲームまで拡張可能
];

export class CacheWarmingService {
  /**
   * 人気ゲームのキャッシュをウォーミング
   */
  static async warmPopularGames(limit: number = 50): Promise<{
    success: number;
    failed: number;
    total: number;
  }> {
    console.log(`[CacheWarming] Starting cache warming for ${limit} popular games...`);

    const gamesToWarm = POPULAR_STEAM_GAMES.slice(0, limit);
    let success = 0;
    let failed = 0;

    // Steam APIのレート制限を考慮して、バッチ処理
    // 10ゲームずつ、1秒の間隔で処理
    const BATCH_SIZE = 10;
    const BATCH_DELAY = 1000; // 1秒

    for (let i = 0; i < gamesToWarm.length; i += BATCH_SIZE) {
      const batch = gamesToWarm.slice(i, i + BATCH_SIZE);

      await Promise.all(
        batch.map(async (appId) => {
          try {
            await GameAPIService.getGameDetails(appId, 'steam');
            success++;
            console.log(`[CacheWarming] ✓ Cached game ${appId}`);
          } catch (error) {
            failed++;
            console.error(`[CacheWarming] ✗ Failed to cache game ${appId}:`, error);
          }
        })
      );

      // 次のバッチまで待機（最後のバッチを除く）
      if (i + BATCH_SIZE < gamesToWarm.length) {
        await new Promise(resolve => setTimeout(resolve, BATCH_DELAY));
      }
    }

    console.log(`[CacheWarming] Complete: ${success} success, ${failed} failed, ${gamesToWarm.length} total`);

    return {
      success,
      failed,
      total: gamesToWarm.length,
    };
  }

  /**
   * 頻繁に閲覧されているゲームを特定してキャッシュ
   * 投稿が多いゲームを自動的にキャッシュ
   */
  static async warmFrequentlyViewedGames(limit: number = 30): Promise<{
    success: number;
    failed: number;
    total: number;
  }> {
    console.log(`[CacheWarming] Warming frequently viewed games (limit: ${limit})...`);

    // 投稿数が多いゲームを取得
    const topGames = await prisma.post.groupBy({
      by: ['gameId', 'platform'],
      _count: {
        gameId: true,
      },
      orderBy: {
        _count: {
          gameId: 'desc',
        },
      },
      take: limit,
      where: {
        isDeleted: false,
        platform: 'steam', // Steam のみ
      },
    });

    let success = 0;
    let failed = 0;

    // バッチ処理
    const BATCH_SIZE = 10;
    const BATCH_DELAY = 1000;

    for (let i = 0; i < topGames.length; i += BATCH_SIZE) {
      const batch = topGames.slice(i, i + BATCH_SIZE);

      await Promise.all(
        batch.map(async (game) => {
          try {
            await GameAPIService.getGameDetails(game.gameId, game.platform as 'steam' | 'itch');
            success++;
            console.log(`[CacheWarming] ✓ Cached frequently viewed game ${game.gameId} (${game._count.gameId} posts)`);
          } catch (error) {
            failed++;
            console.error(`[CacheWarming] ✗ Failed to cache game ${game.gameId}:`, error);
          }
        })
      );

      if (i + BATCH_SIZE < topGames.length) {
        await new Promise(resolve => setTimeout(resolve, BATCH_DELAY));
      }
    }

    console.log(`[CacheWarming] Complete: ${success} success, ${failed} failed, ${topGames.length} total`);

    return {
      success,
      failed,
      total: topGames.length,
    };
  }

  /**
   * 古いキャッシュを更新
   * 24時間以上前のキャッシュを再取得
   */
  static async refreshStaleCache(ageHours: number = 24): Promise<{
    success: number;
    failed: number;
    total: number;
  }> {
    console.log(`[CacheWarming] Refreshing stale cache (older than ${ageHours} hours)...`);

    const staleThreshold = new Date(Date.now() - ageHours * 60 * 60 * 1000);

    const staleGames = await prisma.gameCache.findMany({
      where: {
        lastFetched: {
          lt: staleThreshold,
        },
      },
      take: 100, // 一度に最大100ゲーム
    });

    let success = 0;
    let failed = 0;

    const BATCH_SIZE = 10;
    const BATCH_DELAY = 1000;

    for (let i = 0; i < staleGames.length; i += BATCH_SIZE) {
      const batch = staleGames.slice(i, i + BATCH_SIZE);

      await Promise.all(
        batch.map(async (game) => {
          try {
            // gameId から platform prefix を削除
            const gameId = game.gameId.replace(`${game.platform}_`, '');
            await GameAPIService.getGameDetails(gameId, game.platform as 'steam' | 'itch');
            success++;
            console.log(`[CacheWarming] ✓ Refreshed cache for ${game.gameId}`);
          } catch (error) {
            failed++;
            console.error(`[CacheWarming] ✗ Failed to refresh ${game.gameId}:`, error);
          }
        })
      );

      if (i + BATCH_SIZE < staleGames.length) {
        await new Promise(resolve => setTimeout(resolve, BATCH_DELAY));
      }
    }

    console.log(`[CacheWarming] Complete: ${success} success, ${failed} failed, ${staleGames.length} total`);

    return {
      success,
      failed,
      total: staleGames.length,
    };
  }

  /**
   * 統計情報を取得
   */
  static async getCacheStats(): Promise<{
    totalCached: number;
    steamCached: number;
    itchCached: number;
    averageAge: number; // 平均キャッシュ年齢（分）
    oldestCache: Date | null;
    newestCache: Date | null;
  }> {
    const [total, steam, itch, oldest, newest] = await Promise.all([
      prisma.gameCache.count(),
      prisma.gameCache.count({ where: { platform: 'steam' } }),
      prisma.gameCache.count({ where: { platform: 'itch' } }),
      prisma.gameCache.findFirst({ orderBy: { lastFetched: 'asc' } }),
      prisma.gameCache.findFirst({ orderBy: { lastFetched: 'desc' } }),
    ]);

    // 平均年齢計算
    const allGames = await prisma.gameCache.findMany({
      select: { lastFetched: true },
    });

    const now = Date.now();
    const totalAge = allGames.reduce((sum, game) => {
      return sum + (now - game.lastFetched.getTime());
    }, 0);

    const averageAge = allGames.length > 0
      ? Math.round(totalAge / allGames.length / 1000 / 60) // 分単位
      : 0;

    return {
      totalCached: total,
      steamCached: steam,
      itchCached: itch,
      averageAge,
      oldestCache: oldest?.lastFetched || null,
      newestCache: newest?.lastFetched || null,
    };
  }

  /**
   * 古いキャッシュを削除（クリーンアップ）
   * 30日以上アクセスされていないキャッシュを削除
   */
  static async cleanupOldCache(days: number = 30): Promise<number> {
    console.log(`[CacheWarming] Cleaning up cache older than ${days} days...`);

    const threshold = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const result = await prisma.gameCache.deleteMany({
      where: {
        lastFetched: {
          lt: threshold,
        },
      },
    });

    console.log(`[CacheWarming] Deleted ${result.count} old cache entries`);

    return result.count;
  }
}

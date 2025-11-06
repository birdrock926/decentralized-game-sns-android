import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { CacheWarmingService } from '@/lib/cache-warming';

/**
 * Cache Warming API
 *
 * 人気ゲームのキャッシュを事前に生成
 *
 * 使用方法:
 * 1. 手動実行: 管理者がブラウザからアクセス
 * 2. Cron実行: Vercel Cron、GitHub Actions、または外部Cronサービス
 *
 * POST /api/cache/warm?type=popular&limit=50
 * POST /api/cache/warm?type=frequent&limit=30
 * POST /api/cache/warm?type=refresh&age=24
 * POST /api/cache/warm?type=all
 */

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    // 認証チェック（管理者のみ、またはCronトークン）
    const authHeader = req.headers.get('authorization');
    const cronToken = process.env.CRON_SECRET;

    // Cron トークンチェック
    if (authHeader === `Bearer ${cronToken}` && cronToken) {
      // Cron実行（認証不要）
      console.log('[CacheWarm] Executed via Cron');
    } else {
      // 管理者チェック
      const session = await getServerSession(authOptions);

      if (!session || session.user.role !== 'ADMIN') {
        return NextResponse.json(
          { error: 'Unauthorized. Admin access required.' },
          { status: 403 }
        );
      }

      console.log(`[CacheWarm] Executed by admin: ${session.user.email}`);
    }

    // クエリパラメータ取得
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'all';
    const limit = parseInt(searchParams.get('limit') || '50');
    const age = parseInt(searchParams.get('age') || '24');

    const results: any = {
      timestamp: new Date().toISOString(),
      type,
    };

    // タイプに応じた処理
    switch (type) {
      case 'popular':
        // 人気ゲームをキャッシュ
        results.popular = await CacheWarmingService.warmPopularGames(limit);
        break;

      case 'frequent':
        // 頻繁に閲覧されているゲームをキャッシュ
        results.frequent = await CacheWarmingService.warmFrequentlyViewedGames(limit);
        break;

      case 'refresh':
        // 古いキャッシュを更新
        results.refresh = await CacheWarmingService.refreshStaleCache(age);
        break;

      case 'all':
        // 全てのタイプを実行
        results.popular = await CacheWarmingService.warmPopularGames(50);
        results.frequent = await CacheWarmingService.warmFrequentlyViewedGames(30);
        results.refresh = await CacheWarmingService.refreshStaleCache(24);
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid type. Use: popular, frequent, refresh, or all' },
          { status: 400 }
        );
    }

    // 統計情報を追加
    results.stats = await CacheWarmingService.getCacheStats();

    return NextResponse.json({
      success: true,
      message: 'Cache warming completed',
      results,
    });
  } catch (error) {
    console.error('[CacheWarm] Error:', error);
    return NextResponse.json(
      {
        error: 'Cache warming failed',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * Get cache statistics
 *
 * GET /api/cache/warm
 */
export async function GET() {
  try {
    const stats = await CacheWarmingService.getCacheStats();

    return NextResponse.json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error('[CacheWarm] Error getting stats:', error);
    return NextResponse.json(
      {
        error: 'Failed to get cache stats',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

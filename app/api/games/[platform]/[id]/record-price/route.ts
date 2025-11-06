import { NextRequest, NextResponse } from 'next/server';
import { PriceHistoryService } from '@/lib/price-history';
import { SteamClient } from '@/lib/steam-client';

/**
 * 価格を記録するAPI
 * ゲーム詳細ページアクセス時に自動的に呼び出される
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { platform: string; id: string } }
) {
  try {
    const { platform, id } = params;

    if (platform !== 'steam' && platform !== 'itch') {
      return NextResponse.json({ error: 'Invalid platform' }, { status: 400 });
    }

    // 現在の価格情報を取得
    if (platform === 'steam') {
      const gameDetails = await SteamClient.getGameDetails(id);

      if (gameDetails && gameDetails.price) {
        // 価格を記録
        await PriceHistoryService.recordPrice({
          gameId: id,
          platform: 'steam',
          price: gameDetails.price,
          // TODO: priceInCentsを抽出（価格文字列から数値を取得）
          isFree: gameDetails.price === '無料' || gameDetails.price.toLowerCase() === 'free',
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Record price error:', error);
    return NextResponse.json({ error: 'Failed to record price' }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';

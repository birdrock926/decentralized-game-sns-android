import { NextRequest, NextResponse } from 'next/server';
import { PriceHistoryService } from '@/lib/price-history';

export async function GET(
  request: NextRequest,
  { params }: { params: { platform: string; id: string } }
) {
  try {
    const { platform, id } = params;
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '30');

    if (platform !== 'steam' && platform !== 'itch') {
      return NextResponse.json({ error: 'Invalid platform' }, { status: 400 });
    }

    const history = await PriceHistoryService.getPriceHistory(id, platform, days);

    return NextResponse.json(history);
  } catch (error) {
    console.error('Price history error:', error);
    return NextResponse.json({ error: 'Failed to fetch price history' }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';

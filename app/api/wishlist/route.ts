import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const addWishlistSchema = z.object({
  gameId: z.string(),
  gameName: z.string(),
  gameImage: z.string().optional(),
  platform: z.enum(['steam']),
  addedPrice: z.string().optional(),
  targetPrice: z.string().optional(),
  notifyOnSale: z.boolean().default(true),
});

// GET Wishlist
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is premium
    if (!session.user.isPremium) {
      return NextResponse.json(
        { error: 'Premium subscription required for wishlist feature' },
        { status: 403 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const platform = searchParams.get('platform');

    const where: { userId: string; platform?: string } = {
      userId: session.user.id,
    };

    if (platform) {
      where.platform = platform;
    }

    const wishlistItems = await prisma.wishlist.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(wishlistItems);
  } catch (error) {
    console.error('Get wishlist error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch wishlist' },
      { status: 500 }
    );
  }
}

// ADD to Wishlist
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is premium
    if (!session.user.isPremium) {
      return NextResponse.json(
        { error: 'Premium subscription required for wishlist feature' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = addWishlistSchema.parse(body);

    // トランザクションで重複チェックと作成を実行（レースコンディション防止）
    const wishlistItem = await prisma.$transaction(async (tx) => {
      // Check if already in wishlist
      const existing = await tx.wishlist.findFirst({
        where: {
          userId: session.user.id,
          gameId: validatedData.gameId,
          platform: validatedData.platform,
        },
      });

      if (existing) {
        throw new Error('ALREADY_IN_WISHLIST');
      }

      // Add to wishlist
      return tx.wishlist.create({
        data: {
          userId: session.user.id,
          gameId: validatedData.gameId,
          gameName: validatedData.gameName,
          gameImage: validatedData.gameImage,
          platform: validatedData.platform,
          addedPrice: validatedData.addedPrice,
          currentPrice: validatedData.addedPrice, // Initialize with added price
          targetPrice: validatedData.targetPrice,
          notifyOnSale: validatedData.notifyOnSale,
        },
      });
    });

    return NextResponse.json(wishlistItem);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    if (error instanceof Error && error.message === 'ALREADY_IN_WISHLIST') {
      return NextResponse.json(
        { error: 'Game already in wishlist' },
        { status: 400 }
      );
    }
    console.error('Add to wishlist error:', error);
    return NextResponse.json(
      { error: 'Failed to add to wishlist' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 現在のサブスクリプション取得
    const subscription = await prisma.premiumSubscription.findFirst({
      where: {
        userId: session.user.id,
        status: {
          in: ['ACTIVE', 'CANCELLED'],
        },
      },
      orderBy: {
        endDate: 'desc',
      },
    });

    // ユーザー情報取得
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        isPremium: true,
        premiumSince: true,
        premiumUntil: true,
        hideAds: true,
        reviewColor: true,
      },
    });

    return NextResponse.json({
      isPremium: user?.isPremium || false,
      premiumSince: user?.premiumSince,
      premiumUntil: user?.premiumUntil,
      hideAds: user?.hideAds || false,
      reviewColor: user?.reviewColor,
      subscription: subscription
        ? {
            id: subscription.id,
            plan: subscription.plan,
            status: subscription.status,
            startDate: subscription.startDate,
            endDate: subscription.endDate,
            autoRenew: subscription.autoRenew,
          }
        : null,
    });
  } catch (error) {
    console.error('Subscription status error:', error);
    return NextResponse.json(
      { error: 'Failed to get subscription status' },
      { status: 500 }
    );
  }
}

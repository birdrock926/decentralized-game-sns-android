import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // アクティブなサブスクリプション取得
    const subscription = await prisma.premiumSubscription.findFirst({
      where: {
        userId: session.user.id,
        status: 'ACTIVE',
      },
      orderBy: {
        endDate: 'desc',
      },
    });

    if (!subscription) {
      return NextResponse.json(
        { error: 'No active subscription found' },
        { status: 404 }
      );
    }

    // 自動更新をオフ（期限まで利用可能）
    await prisma.premiumSubscription.update({
      where: { id: subscription.id },
      data: {
        autoRenew: false,
        status: 'CANCELLED',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Subscription cancelled. You can use premium features until the end date.',
      endDate: subscription.endDate,
    });
  } catch (error) {
    console.error('Subscription cancellation error:', error);
    return NextResponse.json(
      { error: 'Failed to cancel subscription' },
      { status: 500 }
    );
  }
}

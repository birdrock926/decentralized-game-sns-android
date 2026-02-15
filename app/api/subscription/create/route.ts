import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const createSubscriptionSchema = z.object({
  plan: z.enum(['MONTHLY', 'YEARLY']),
  provider: z.enum(['stripe', 'play-billing']),
  paymentToken: z.string().optional(), // Stripe token or Play Billing token
});

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { plan, provider, paymentToken } = createSubscriptionSchema.parse(body);

    // プラン期間計算
    const startDate = new Date();
    const endDate = new Date();
    if (plan === 'MONTHLY') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    // サブスクリプション作成とユーザー更新をトランザクションで実行（レースコンディション防止）
    const subscription = await prisma.$transaction(async (tx) => {
      // 既存のアクティブなサブスクリプション確認（トランザクション内）
      const existingSubscription = await tx.premiumSubscription.findFirst({
        where: {
          userId: session.user.id,
          status: 'ACTIVE',
          endDate: {
            gte: new Date(),
          },
        },
      });

      if (existingSubscription) {
        throw new Error('ACTIVE_SUBSCRIPTION_EXISTS');
      }

      const sub = await tx.premiumSubscription.create({
        data: {
          userId: session.user.id,
          plan,
          status: 'ACTIVE',
          startDate,
          endDate,
          autoRenew: true,
          paymentMethod: provider,
          transactionId: paymentToken,
        },
      });

      // ユーザーのプレミアムステータス更新
      await tx.user.update({
        where: { id: session.user.id },
        data: {
          isPremium: true,
          premiumSince: startDate,
          premiumUntil: endDate,
        },
      });

      return sub;
    });

    return NextResponse.json({
      success: true,
      subscription: {
        id: subscription.id,
        plan: subscription.plan,
        endDate: subscription.endDate,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'ACTIVE_SUBSCRIPTION_EXISTS') {
      return NextResponse.json(
        { error: 'Active subscription already exists' },
        { status: 400 }
      );
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Subscription creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create subscription' },
      { status: 500 }
    );
  }
}

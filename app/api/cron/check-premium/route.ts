import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

/**
 * Secure constant-time string comparison to prevent timing attacks
 */
function secureCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Cron job to check and update expired premium memberships
 *
 * This endpoint should be called by a cron service (e.g., Vercel Cron)
 * to automatically check for expired premium memberships and update user status.
 *
 * Security: Requires CRON_SECRET to match the environment variable
 *
 * Usage:
 * - Vercel Cron: Set up in vercel.json
 * - Manual: curl -X POST https://your-domain.com/api/cron/check-premium -H "Authorization: Bearer YOUR_CRON_SECRET"
 */
export async function POST(request: NextRequest) {
  try {
    // Verify cron secret for security
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret) {
      console.error('CRON_SECRET is not configured');
      return NextResponse.json(
        { error: 'Cron job not configured' },
        { status: 500 }
      );
    }

    // Check authorization using timing-safe comparison
    const token = authHeader?.replace('Bearer ', '') || '';
    if (!secureCompare(token, cronSecret)) {
      console.warn('Unauthorized cron job attempt');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const now = new Date();

    // Find all users with expired premium
    const expiredUsers = await prisma.user.findMany({
      where: {
        isPremium: true,
        premiumUntil: {
          lt: now,
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        premiumUntil: true,
      },
    });

    console.log(`Found ${expiredUsers.length} expired premium memberships`);

    // Update each user's premium status
    const updatePromises = expiredUsers.map(async (user) => {
      try {
        // トランザクションでユーザー更新と通知作成を実行
        await prisma.$transaction(async (tx) => {
          // Update user's premium status
          await tx.user.update({
            where: { id: user.id },
            data: {
              isPremium: false,
              reviewColor: null,
              hideAds: false,
            },
          });

          // Create notification for the user
          await tx.notification.create({
            data: {
              userId: user.id,
              type: 'SYSTEM',
              title: 'プレミアムメンバーシップの有効期限が切れました',
              message: 'プレミアムメンバーシップの有効期限が切れました。継続するには、設定ページから再度購入してください。',
              isRead: false,
            },
          });
        });

        console.log(`Updated premium status for user ${user.id} (${user.email})`);
        return { success: true, userId: user.id };
      } catch (error) {
        console.error(`Failed to update user ${user.id}:`, error);
        return { success: false, userId: user.id, error };
      }
    });

    // Wait for all updates to complete
    const results = await Promise.all(updatePromises);

    // Count successes and failures
    const successCount = results.filter((r) => r.success).length;
    const failureCount = results.filter((r) => !r.success).length;

    console.log(`Premium expiry check completed: ${successCount} success, ${failureCount} failures`);

    return NextResponse.json({
      success: true,
      message: 'Premium expiry check completed',
      stats: {
        total: expiredUsers.length,
        success: successCount,
        failures: failureCount,
      },
      processedAt: now.toISOString(),
    });
  } catch (error) {
    console.error('Premium expiry check error:', error);
    return NextResponse.json(
      {
        error: 'Failed to check premium expiry',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * GET endpoint for health check
 */
export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return NextResponse.json(
      { error: 'Cron job not configured' },
      { status: 500 }
    );
  }

  const token = authHeader?.replace('Bearer ', '') || '';
  if (!secureCompare(token, cronSecret)) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  // Get count of users with expired premium
  const now = new Date();
  const expiredCount = await prisma.user.count({
    where: {
      isPremium: true,
      premiumUntil: {
        lt: now,
      },
    },
  });

  return NextResponse.json({
    status: 'healthy',
    expiredPremiumCount: expiredCount,
    checkedAt: now.toISOString(),
  });
}

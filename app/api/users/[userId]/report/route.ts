import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { withRateLimit } from '@/lib/with-rate-limit';
import { RateLimitPresets } from '@/lib/rate-limit';
import { z } from 'zod';

const reportSchema = z.object({
  reason: z.string().min(1).max(200).trim(),
  details: z.string().max(500).trim().optional(),
});

export const dynamic = 'force-dynamic';

async function handleReportUser(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if reporter is banned
    if (session.user.isBanned) {
      return NextResponse.json({ error: 'Your account is banned' }, { status: 403 });
    }

    const body = await request.json();
    const validatedData = reportSchema.parse(body);

    const reportedUserId = params.userId;

    // Validate userId format (CUID)
    if (!reportedUserId || !/^c[a-z0-9]{24}$/.test(reportedUserId)) {
      return NextResponse.json({ error: 'Invalid user ID' }, { status: 400 });
    }

    if (reportedUserId === session.user.id) {
      return NextResponse.json(
        { error: 'You cannot report your own profile' },
        { status: 400 }
      );
    }

    // Check if target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: reportedUserId },
      select: { id: true, isBanned: true },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Already banned users don't need to be reported
    if (targetUser.isBanned) {
      return NextResponse.json(
        { error: 'This user is already banned' },
        { status: 400 }
      );
    }

    // トランザクションで重複チェックと作成を実行（レースコンディション防止）
    const report = await prisma.$transaction(async (tx) => {
      // Avoid duplicate pending reports by the same user
      const existingReport = await tx.report.findFirst({
        where: {
          userId: session.user.id,
          reportedUserId,
          targetType: 'PROFILE',
          status: 'PENDING',
        },
      });

      if (existingReport) {
        throw new Error('ALREADY_REPORTED');
      }

      return tx.report.create({
        data: {
          userId: session.user.id,
          reportedUserId,
          targetType: 'PROFILE',
          reason: validatedData.reason,
          details: validatedData.details,
        },
      });
    });

    return NextResponse.json({ success: true, reportId: report.id });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    if (error instanceof Error && error.message === 'ALREADY_REPORTED') {
      return NextResponse.json(
        { error: 'You have already reported this profile' },
        { status: 400 }
      );
    }
    console.error('Report profile error:', error);
    return NextResponse.json({ error: 'Failed to report profile' }, { status: 500 });
  }
}

export const POST = withRateLimit(handleReportUser, RateLimitPresets.report);

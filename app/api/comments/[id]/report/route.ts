import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { withRateLimit } from '@/lib/with-rate-limit';
import { RateLimitPresets } from '@/lib/rate-limit';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const reportSchema = z.object({
  reason: z.string().min(1).max(200).trim(),
  details: z.string().max(500).trim().optional(),
});

async function handleReportComment(
  request: NextRequest,
  { params }: { params: { id: string } }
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
    const { reason, details } = reportSchema.parse(body);

    const commentId = params.id;

    // Validate commentId format (CUID)
    if (!commentId || !/^c[a-z0-9]{24}$/.test(commentId)) {
      return NextResponse.json({ error: 'Invalid comment ID' }, { status: 400 });
    }

    const comment = await prisma.comment.findUnique({
      where: { id: commentId, isDeleted: false },
      select: { id: true, postId: true, userId: true },
    });

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    // Prevent reporting own comments
    if (comment.userId === session.user.id) {
      return NextResponse.json(
        { error: 'You cannot report your own comment' },
        { status: 400 }
      );
    }

    // トランザクションで重複チェックと作成を実行（レースコンディション防止）
    const report = await prisma.$transaction(async (tx) => {
      // Check for existing pending report
      const existingReport = await tx.report.findFirst({
        where: {
          userId: session.user.id,
          commentId: comment.id,
          targetType: 'COMMENT',
          status: 'PENDING',
        },
      });

      if (existingReport) {
        throw new Error('ALREADY_REPORTED');
      }

      return tx.report.create({
        data: {
          userId: session.user.id,
          postId: comment.postId,
          commentId: comment.id,
          reportedUserId: comment.userId || undefined,
          targetType: 'COMMENT',
          reason,
          details,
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
        { error: 'You have already reported this comment' },
        { status: 400 }
      );
    }
    console.error('Report comment error:', error);
    return NextResponse.json({ error: 'Failed to report comment' }, { status: 500 });
  }
}

export const POST = withRateLimit(handleReportComment, RateLimitPresets.report);

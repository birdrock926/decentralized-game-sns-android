import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const reportSchema = z.object({
  reason: z.string().min(1).max(200),
  details: z.string().max(500).optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { reason, details } = reportSchema.parse(body);

    const comment = await prisma.comment.findUnique({
      where: { id: params.id, isDeleted: false },
      select: { id: true, postId: true, userId: true },
    });

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    // トランザクションで重複チェックと作成を実行（レースコンディション防止）
    await prisma.$transaction(async (tx) => {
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

      await tx.report.create({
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

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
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

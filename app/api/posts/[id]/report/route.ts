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

async function handleReportPost(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is banned
    if (session.user.isBanned) {
      return NextResponse.json({ error: 'Your account is banned' }, { status: 403 });
    }

    const body = await request.json();
    const validatedData = reportSchema.parse(body);

    const postId = params.id;

    // Validate postId format (CUID)
    if (!postId || !/^c[a-z0-9]{24}$/.test(postId)) {
      return NextResponse.json({ error: 'Invalid post ID' }, { status: 400 });
    }

    // Check if post exists
    const post = await prisma.post.findUnique({
      where: { id: postId, isDeleted: false },
      select: { id: true, userId: true },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // 自身の投稿を通報することはできない
    if (post.userId === session.user.id) {
      return NextResponse.json(
        { error: 'You cannot report your own post' },
        { status: 400 }
      );
    }

    // トランザクションで重複チェックと作成を実行（レースコンディション防止）
    const report = await prisma.$transaction(async (tx) => {
      // Check if user already reported this post
      const existingReport = await tx.report.findFirst({
        where: {
          userId: session.user.id,
          postId,
          targetType: 'POST',
          status: 'PENDING',
        },
      });

      if (existingReport) {
        throw new Error('ALREADY_REPORTED');
      }

      return tx.report.create({
        data: {
          userId: session.user.id,
          postId,
          targetType: 'POST',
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
        { error: 'You have already reported this post' },
        { status: 400 }
      );
    }
    console.error('Report post error:', error);
    return NextResponse.json({ error: 'Failed to report post' }, { status: 500 });
  }
}

export const POST = withRateLimit(handleReportPost, RateLimitPresets.report);

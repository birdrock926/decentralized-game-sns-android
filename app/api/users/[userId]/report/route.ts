import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const reportSchema = z.object({
  reason: z.string().min(1),
  details: z.string().max(500).optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = reportSchema.parse(body);

    const reportedUserId = params.userId;

    if (reportedUserId === session.user.id) {
      return NextResponse.json(
        { error: 'You cannot report your own profile' },
        { status: 400 }
      );
    }

    // Check if target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: reportedUserId },
      select: { id: true },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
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

    return NextResponse.json(report);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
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

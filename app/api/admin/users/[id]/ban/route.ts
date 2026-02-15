import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const banUserSchema = z.object({
  reason: z.string().min(1).max(500).trim(),
});

export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const validatedData = banUserSchema.parse(body);

    const userId = params.id;

    // Validate userId format (CUID)
    if (!userId || !/^c[a-z0-9]{24}$/.test(userId)) {
      return NextResponse.json({ error: 'Invalid user ID' }, { status: 400 });
    }

    // Prevent self-ban
    if (userId === session.user.id) {
      return NextResponse.json({ error: 'You cannot ban yourself' }, { status: 400 });
    }

    // Check if user exists and is not already banned
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, isBanned: true, role: true },
    });

    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (existingUser.isBanned) {
      return NextResponse.json({ error: 'User is already banned' }, { status: 400 });
    }

    // Prevent banning admins
    if (existingUser.role === 'ADMIN') {
      return NextResponse.json({ error: 'Cannot ban an admin' }, { status: 400 });
    }

    // BANとNotificationをトランザクションで実行
    const user = await prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: userId },
        data: {
          isBanned: true,
          bannedAt: new Date(),
          bannedReason: validatedData.reason,
        },
      });

      // Create notification for the banned user
      await tx.notification.create({
        data: {
          userId,
          type: 'ADMIN',
          title: 'アカウントがBANされました',
          message: `理由: ${validatedData.reason}`,
        },
      });

      return updated;
    });

    return NextResponse.json(user);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Ban user error:', error);
    return NextResponse.json({ error: 'Failed to ban user' }, { status: 500 });
  }
}

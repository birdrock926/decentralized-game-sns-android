import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const banUserSchema = z.object({
  reason: z.string().min(1),
});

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

    const user = await prisma.user.update({
      where: { id: params.id },
      data: {
        isBanned: true,
        bannedAt: new Date(),
        bannedReason: validatedData.reason,
      },
    });

    // Create notification for the banned user
    await prisma.notification.create({
      data: {
        userId: params.id,
        type: 'ADMIN',
        title: 'アカウントがBANされました',
        message: `理由: ${validatedData.reason}`,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Ban user error:', error);
    return NextResponse.json({ error: 'Failed to ban user' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const user = await prisma.user.update({
      where: { id: params.id },
      data: {
        isBanned: false,
        bannedAt: null,
        bannedReason: null,
      },
    });

    // Create notification for the user
    await prisma.notification.create({
      data: {
        userId: params.id,
        type: 'ADMIN',
        title: 'BANが解除されました',
        message: 'アカウントのBANが解除されました。引き続きご利用いただけます。',
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error('Unban user error:', error);
    return NextResponse.json({ error: 'Failed to unban user' }, { status: 500 });
  }
}

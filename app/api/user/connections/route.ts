import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [accounts, user] = await Promise.all([
      prisma.account.findMany({
        where: { userId: session.user.id },
        select: {
          id: true,
          provider: true,
          providerAccountId: true,
        },
      }),
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          steamProfileUrl: true,
          showSteamProfile: true,
        },
      }),
    ]);

    return NextResponse.json({
      accounts,
      steamProfileUrl: user?.steamProfileUrl ?? null,
      showSteamProfile: user?.showSteamProfile ?? false,
    });
  } catch (error) {
    console.error('Get account connections error:', error);
    return NextResponse.json({ error: 'Failed to fetch connections' }, { status: 500 });
  }
}

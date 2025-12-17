import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { provider: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const provider = params.provider.toLowerCase();

    const accounts = await prisma.account.findMany({
      where: { userId: session.user.id },
      select: { id: true, provider: true },
    });

    if (accounts.length <= 1) {
      return NextResponse.json(
        { error: 'At least one sign-in method is required. Unable to disconnect the last provider.' },
        { status: 400 }
      );
    }

    const target = accounts.find((a) => a.provider === provider);

    if (!target) {
      return NextResponse.json({ error: 'Connection not found' }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.account.delete({ where: { id: target.id } });

      if (provider === 'steam') {
        await tx.user.update({
          where: { id: session.user.id },
          data: {
            steamId: null,
            steamProfileUrl: null,
            showSteamProfile: false,
          },
        });
      }

      if (provider === 'discord') {
        await tx.user.update({
          where: { id: session.user.id },
          data: {
            discordId: null,
            discordUsername: null,
          },
        });
      }

      if (provider === 'line') {
        await tx.user.update({
          where: { id: session.user.id },
          data: {
            lineId: null,
            lineDisplayName: null,
          },
        });
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete connection error:', error);
    return NextResponse.json({ error: 'Failed to delete connection' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ensureDefaultBadges } from '@/lib/badge-service';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const assignSchema = z.object({
  code: z.string().min(2).max(50),
  level: z.number().int().min(1).max(10).optional(),
  note: z.string().max(200).optional(),
});

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await ensureDefaultBadges();

    const userBadges = await prisma.userBadge.findMany({
      where: { userId: session.user.id },
      include: { badge: true },
      orderBy: [
        { badge: { sortOrder: 'asc' } },
        { awardedAt: 'desc' },
      ],
    });

    return NextResponse.json(userBadges);
  } catch (error) {
    console.error('Get user badges error:', error);
    return NextResponse.json({ error: 'Failed to fetch badges' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validated = assignSchema.parse(body);

    await ensureDefaultBadges();

    const badge = await prisma.badge.findUnique({
      where: { code: validated.code },
    });

    if (!badge || !badge.isActive) {
      return NextResponse.json({ error: 'Badge not found or inactive' }, { status: 404 });
    }

    const userBadge = await prisma.userBadge.upsert({
      where: {
        userId_badgeId: {
          userId: session.user.id,
          badgeId: badge.id,
        },
      },
      update: {
        level: validated.level ?? 1,
        note: validated.note,
      },
      create: {
        userId: session.user.id,
        badgeId: badge.id,
        level: validated.level ?? 1,
        note: validated.note,
      },
      include: {
        badge: true,
      },
    });

    return NextResponse.json(userBadge);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Assign badge error:', error);
    return NextResponse.json({ error: 'Failed to assign badge' }, { status: 500 });
  }
}

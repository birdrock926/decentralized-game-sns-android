import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ensureDefaultBadges } from '@/lib/badge-service';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const badgeSchema = z.object({
  code: z.string().min(2).max(50),
  name: z.string().min(1).max(100),
  description: z.string().max(300).optional(),
  icon: z.string().max(50).optional(),
  themeColor: z.string().max(20).optional(),
  category: z.string().max(50).optional(),
  sortOrder: z.number().int().optional(),
  isActive: z.boolean().optional(),
});

export async function GET() {
  try {
    await ensureDefaultBadges();
    const badges = await prisma.badge.findMany({
      where: { isActive: true },
      orderBy: [
        { sortOrder: 'asc' },
        { createdAt: 'asc' },
      ],
    });

    return NextResponse.json(badges);
  } catch (error) {
    console.error('Get badges error:', error);
    return NextResponse.json({ error: 'Failed to fetch badges' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const validated = badgeSchema.parse(body);

    const badge = await prisma.badge.upsert({
      where: { code: validated.code },
      update: {
        name: validated.name,
        description: validated.description,
        icon: validated.icon,
        themeColor: validated.themeColor,
        category: validated.category,
        sortOrder: validated.sortOrder ?? 0,
        isActive: validated.isActive ?? true,
      },
      create: {
        code: validated.code,
        name: validated.name,
        description: validated.description,
        icon: validated.icon,
        themeColor: validated.themeColor,
        category: validated.category,
        sortOrder: validated.sortOrder ?? 0,
        isActive: validated.isActive ?? true,
      },
    });

    return NextResponse.json(badge);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Create/update badge error:', error);
    return NextResponse.json({ error: 'Failed to save badge' }, { status: 500 });
  }
}

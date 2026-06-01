import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search');
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const sortBy = searchParams.get('sortBy') || 'popular'; // 'popular' or 'recent'

    const where: any = {};

    // Search by tag name
    if (search) {
      where.name = {
        contains: search,
        mode: 'insensitive',
      };
    }

    const tags = await prisma.tag.findMany({
      where,
      orderBy:
        sortBy === 'popular'
          ? { count: 'desc' }
          : { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
        name: true,
        slug: true,
        count: true,
      },
    });

    return NextResponse.json(tags);
  } catch (error) {
    console.error('Get tags error:', error);
    return NextResponse.json({ error: 'Failed to fetch tags' }, { status: 500 });
  }
}

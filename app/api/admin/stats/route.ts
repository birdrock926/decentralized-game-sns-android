import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const [
      pendingReports,
      totalPosts,
      totalUsers,
      deletedPosts,
      bannedUsers,
      pendingContacts,
    ] = await Promise.all([
      prisma.report.count({ where: { status: 'PENDING' } }),
      prisma.post.count({ where: { isDeleted: false } }),
      prisma.user.count(),
      prisma.post.count({ where: { isDeleted: true } }),
      prisma.user.count({ where: { isBanned: true } }),
      prisma.contactRequest.count({ where: { status: 'PENDING' } }),
    ]);

    return NextResponse.json({
      pendingReports,
      totalPosts,
      totalUsers,
      deletedPosts,
      bannedUsers,
      pendingContacts,
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}

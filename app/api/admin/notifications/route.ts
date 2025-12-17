import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const notificationSchema = z.object({
  title: z.string().min(1).max(100),
  message: z.string().min(1).max(500),
  link: z.string().optional(),
});

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const validatedData = notificationSchema.parse(body);

    // Get all users
    const users = await prisma.user.findMany({
      select: { id: true },
    });

    // Create notifications for all users
    await prisma.notification.createMany({
      data: users.map((user) => ({
        userId: user.id,
        type: 'ADMIN',
        title: validatedData.title,
        message: validatedData.message,
        link: validatedData.link,
      })),
    });

    return NextResponse.json({ success: true, count: users.length });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Send admin notification error:', error);
    return NextResponse.json({ error: 'Failed to send notifications' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { userId } = params;

    // Cannot follow yourself
    if (session.user.id === userId) {
      return NextResponse.json({ error: 'Cannot follow yourself' }, { status: 400 });
    }

    // Check if user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // トランザクションでフォロー処理を実行（レースコンディション防止）
    await prisma.$transaction(async (tx) => {
      // Check if already following
      const existingFollow = await tx.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: session.user.id,
            followingId: userId,
          },
        },
      });

      if (existingFollow) {
        throw new Error('ALREADY_FOLLOWING');
      }

      await tx.follow.create({
        data: {
          followerId: session.user.id,
          followingId: userId,
        },
      });

      // Update follower counts
      await tx.user.update({
        where: { id: session.user.id },
        data: { followingCount: { increment: 1 } },
      });

      await tx.user.update({
        where: { id: userId },
        data: { followersCount: { increment: 1 } },
      });

      // Create notification
      await tx.notification.create({
        data: {
          userId: userId,
          type: 'FOLLOW',
          title: '新しいフォロワー',
          message: `${session.user.name || 'Someone'}さんがあなたをフォローしました`,
          link: `/users/${session.user.id}`,
        },
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === 'ALREADY_FOLLOWING') {
      return NextResponse.json({ error: 'Already following' }, { status: 400 });
    }
    console.error('Follow user error:', error);
    return NextResponse.json({ error: 'Failed to follow user' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { userId } = params;

    // Check if following
    const existingFollow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: session.user.id,
          followingId: userId,
        },
      },
    });

    if (!existingFollow) {
      return NextResponse.json({ error: 'Not following' }, { status: 400 });
    }

    // Remove follow relationship
    await prisma.$transaction(async (tx) => {
      await tx.follow.delete({
        where: {
          followerId_followingId: {
            followerId: session.user.id,
            followingId: userId,
          },
        },
      });

      // Update follower counts
      await tx.user.update({
        where: { id: session.user.id },
        data: { followingCount: { decrement: 1 } },
      });

      await tx.user.update({
        where: { id: userId },
        data: { followersCount: { decrement: 1 } },
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Unfollow user error:', error);
    return NextResponse.json({ error: 'Failed to unfollow user' }, { status: 500 });
  }
}

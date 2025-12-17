import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const post = await prisma.post.findUnique({
      where: { id: params.id },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Check if user is the owner or admin
    if (post.userId !== session.user.id && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.post.update({
      where: { id: params.id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
        deletedBy: session.user.id,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete post error:', error);
    return NextResponse.json({ error: 'Failed to delete post' }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    const post = await prisma.post.findUnique({
      where: {
        id: params.id,
        isDeleted: false,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            isPremium: true,
            reviewColor: true,
            badges: {
              include: { badge: true },
              orderBy: [
                { badge: { sortOrder: 'asc' } },
                { awardedAt: 'desc' },
              ],
              take: 3,
            },
          },
        },
        postTags: {
          include: {
            tag: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        reactions: {
          select: {
            type: true,
            userId: true,
          },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const reactionCounts: Record<string, number> = {};
    post.reactions.forEach((reaction) => {
      reactionCounts[reaction.type] = (reactionCounts[reaction.type] || 0) + 1;
    });

    const userReaction = session?.user
      ? post.reactions.find((reaction) => reaction.userId === session.user.id)?.type || null
      : null;

    const { reactions, postTags, user, ...rest } = post as any;
    const authorBadges = user?.badges?.map((badgeRelation: any) => badgeRelation.badge) || [];
    const likesCount = reactionCounts['like'] || 0;

    const transformed = {
      ...rest,
      user: user
        ? {
            id: user.id,
            name: user.name,
            displayName: user.name,
            image: user.image,
            isPremium: user.isPremium,
            reviewColor: user.reviewColor,
          }
        : null,
      tags: postTags.map((pt: any) => pt.tag),
      reactionCounts,
      userReaction,
      isLiked: userReaction === 'like',
      _count: { likes: likesCount },
      authorBadges,
    };

    return NextResponse.json(transformed);
  } catch (error) {
    console.error('Get post error:', error);
    return NextResponse.json({ error: 'Failed to fetch post' }, { status: 500 });
  }
}

// Update post settings (currently: allowComments toggle)
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { allowComments } = body;

    if (typeof allowComments !== 'boolean') {
      return NextResponse.json({ error: 'allowComments must be boolean' }, { status: 400 });
    }

    const post = await prisma.post.findUnique({
      where: { id: params.id },
      select: { userId: true },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Only owner or admin can toggle
    if (post.userId !== session.user.id && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.post.update({
      where: { id: params.id },
      data: { allowComments },
    });

    return NextResponse.json({ success: true, allowComments });
  } catch (error) {
    console.error('Update post error:', error);
    return NextResponse.json({ error: 'Failed to update post' }, { status: 500 });
  }
}

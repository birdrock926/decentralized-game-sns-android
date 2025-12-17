import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// Backward-compatible like endpoint that now proxies to reaction(type "like")
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const postId = params.id;
    const userId = session.user.id;

    const post = await prisma.post.findUnique({
      where: { id: postId, isDeleted: false },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const existingReaction = await prisma.reaction.findUnique({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });

    if (existingReaction?.type === 'like') {
      await prisma.reaction.delete({
        where: { id: existingReaction.id },
      });
      return NextResponse.json({ liked: false });
    }

    if (existingReaction) {
      await prisma.reaction.update({
        where: { id: existingReaction.id },
        data: { type: 'like' },
      });
    } else {
      await prisma.reaction.create({
        data: {
          userId,
          postId,
          type: 'like',
        },
      });
    }

    if (post.userId && post.userId !== userId) {
      await prisma.notification.create({
        data: {
          userId: post.userId,
          type: 'REACTION',
          title: 'リアクションがありました',
          message: `${session.user.name}さんがあなたの投稿に👍リアクションしました`,
          link: `/posts/${postId}`,
        },
      });
    }

    return NextResponse.json({ liked: true });
  } catch (error) {
    console.error('Like post error:', error);
    return NextResponse.json({ error: 'Failed to like post' }, { status: 500 });
  }
}

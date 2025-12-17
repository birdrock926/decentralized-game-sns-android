import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const createCommentSchema = z.object({
  content: z.string().min(1).max(1000),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    const post = await prisma.post.findUnique({
      where: { id: params.id, isDeleted: false },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const comments = await prisma.comment.findMany({
      where: { postId: params.id, isDeleted: false },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        post: {
          select: { userId: true },
        },
      },
      take: 100,
    });

    const transformed = comments.map((c) => {
      const isMine = session?.user?.id === c.userId;
      const isPostOwner = session?.user?.id === c.post?.userId;
      const isAdmin = session?.user?.role === 'ADMIN';

      return {
        id: c.id,
        content: c.content,
        createdAt: c.createdAt,
        user: c.user
          ? { id: c.user.id, name: c.user.name, image: c.user.image }
          : null,
        canDelete: Boolean(isMine || isPostOwner || isAdmin),
      };
    });

    return NextResponse.json(transformed);
  } catch (error) {
    console.error('Get comments error:', error);
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validated = createCommentSchema.parse(body);

    const post = await prisma.post.findUnique({
      where: { id: params.id, isDeleted: false },
      select: { id: true, userId: true, allowComments: true, title: true },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    if (!post.allowComments) {
      return NextResponse.json({ error: 'Comments are disabled for this post' }, { status: 403 });
    }

    const comment = await prisma.comment.create({
      data: {
        postId: params.id,
        userId: session.user.id,
        content: validated.content,
      },
      include: {
        user: {
          select: { id: true, name: true, image: true },
        },
      },
    });

    // Notify post owner (if not the same user and owner exists)
    if (post.userId && post.userId !== session.user.id) {
      await prisma.notification.create({
        data: {
          userId: post.userId,
          type: 'COMMENT',
          title: '新しいコメント',
          message: `${session.user.name || 'Someone'}: ${validated.content.slice(0, 80)}`,
          link: `/posts/${params.id}`,
        },
      });
    }

    return NextResponse.json({
      id: comment.id,
      content: comment.content,
      createdAt: comment.createdAt,
      user: comment.user,
      canDelete: false, // client will refetch list to update flags
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Create comment error:', error);
    return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// Delete (soft) a comment: allowed for comment author, post owner, or admin
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; commentId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const comment = await prisma.comment.findUnique({
      where: { id: params.commentId, isDeleted: false },
      select: { userId: true, postId: true },
    });

    if (!comment || comment.postId !== params.id) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    const post = await prisma.post.findUnique({
      where: { id: comment.postId },
      select: { userId: true },
    });

    const isOwner = comment.userId === session.user.id;
    const isPostOwner = post?.userId === session.user.id;
    const isAdmin = session.user.role === 'ADMIN';

    if (!isOwner && !isPostOwner && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.comment.update({
      where: { id: params.commentId },
      data: { isDeleted: true },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete comment error:', error);
    return NextResponse.json({ error: 'Failed to delete comment' }, { status: 500 });
  }
}

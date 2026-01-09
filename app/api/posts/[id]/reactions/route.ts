import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { isValidReactionType } from '@/lib/reactions';

const reactionSchema = z.object({
  type: z.string().nullable().optional(),
});

async function getReactionSummary(postId: string, userId?: string | null) {
  const reactions = await prisma.reaction.findMany({
    where: { postId },
    select: {
      type: true,
      userId: true,
    },
  });

  const reactionCounts: Record<string, number> = {};
  reactions.forEach((reaction) => {
    reactionCounts[reaction.type] = (reactionCounts[reaction.type] || 0) + 1;
  });

  const userReaction = userId
    ? reactions.find((reaction) => reaction.userId === userId)?.type || null
    : null;

  return { reactionCounts, userReaction };
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const summary = await getReactionSummary(params.id, session?.user?.id);
    return NextResponse.json(summary);
  } catch (error) {
    console.error('Get reactions error:', error);
    return NextResponse.json({ error: 'Failed to fetch reactions' }, { status: 500 });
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

    const { type } = reactionSchema.parse(await request.json());
    const selectedType = isValidReactionType(type) ? type : null;
    const postId = params.id;
    const userId = session.user.id;

    const post = await prisma.post.findUnique({
      where: { id: postId, isDeleted: false },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // トランザクションでリアクション処理を実行（レースコンディション防止）
    await prisma.$transaction(async (tx) => {
      const existing = await tx.reaction.findUnique({
        where: {
          postId_userId: {
            postId,
            userId,
          },
        },
      });

      // Toggle/remove when same reaction is sent again or null is provided
      if (!selectedType || existing?.type === selectedType) {
        if (existing) {
          await tx.reaction.delete({ where: { id: existing.id } });
        }
      } else if (existing) {
        await tx.reaction.update({
          where: { id: existing.id },
          data: { type: selectedType },
        });
      } else {
        await tx.reaction.create({
          data: {
            postId,
            userId,
            type: selectedType,
          },
        });
      }

      if (post.userId && post.userId !== userId && selectedType) {
        await tx.notification.create({
          data: {
            userId: post.userId,
            type: 'REACTION',
            title: 'リアクションがありました',
            message: `${session.user.name}さんがあなたの投稿にリアクションしました`,
            link: `/posts/${postId}`,
          },
        });
      }
    });

    const summary = await getReactionSummary(postId, userId);
    return NextResponse.json(summary);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Set reaction error:', error);
    return NextResponse.json({ error: 'Failed to update reaction' }, { status: 500 });
  }
}

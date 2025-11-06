import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const createPostSchema = z.object({
  gameId: z.string(),
  gameName: z.string(),
  gameImage: z.string().optional(),
  platform: z.enum(['steam', 'itch']),
  title: z.string().min(1).max(100),
  content: z.string().min(10).max(2000),
  rating: z.number().min(1).max(5).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = createPostSchema.parse(body);

    const post = await prisma.post.create({
      data: {
        userId: session.user.id,
        gameId: validatedData.gameId,
        gameName: validatedData.gameName,
        gameImage: validatedData.gameImage,
        platform: validatedData.platform,
        title: validatedData.title,
        content: validatedData.content,
        rating: validatedData.rating,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        _count: {
          select: {
            likes: true,
          },
        },
      },
    });

    return NextResponse.json(post);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Create post error:', error);
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const searchParams = request.nextUrl.searchParams;

    const gameId = searchParams.get('gameId');
    const platform = searchParams.get('platform');
    const userId = searchParams.get('userId');

    const where: any = {
      isDeleted: false,
    };

    if (gameId) where.gameId = gameId;
    if (platform) where.platform = platform;
    if (userId) where.userId = userId;

    const posts = await prisma.post.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        _count: {
          select: {
            likes: true,
          },
        },
        likes: session?.user
          ? {
              where: {
                userId: session.user.id,
              },
              select: {
                id: true,
              },
            }
          : false,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 50,
    });

    // Add isLiked field
    const postsWithLikes = posts.map((post) => ({
      ...post,
      isLiked: session?.user ? (post.likes as any[]).length > 0 : false,
      likes: undefined, // Remove the likes array from response
    }));

    return NextResponse.json(postsWithLikes);
  } catch (error) {
    console.error('Get posts error:', error);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}

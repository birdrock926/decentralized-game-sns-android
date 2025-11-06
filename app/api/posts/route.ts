import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { withRateLimit } from '@/lib/with-rate-limit';
import { RateLimitPresets } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const createPostSchema = z.object({
  gameId: z.string(),
  gameName: z.string(),
  gameImage: z.string().optional(),
  platform: z.enum(['steam', 'itch']),
  title: z.string().min(1).max(100),
  content: z.string().min(1).max(2000), // 最小文字数制限を10文字から1文字に変更
  rating: z.number().min(1).max(5).optional(),
  tags: z.array(z.string()).max(10).optional(), // Tag names
  isAnonymous: z.boolean().optional(),
  anonymousName: z.string().min(1).max(50).optional(),
});

// Get client IP address
function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');

  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  if (realIp) {
    return realIp;
  }

  return 'unknown';
}

// Create or get tag by name (with transaction support)
async function getOrCreateTag(name: string, tx?: any) {
  const prismaClient = tx || prisma;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  let tag = await prismaClient.tag.findUnique({
    where: { slug },
  });

  if (!tag) {
    tag = await prismaClient.tag.create({
      data: {
        name,
        slug,
        count: 0,
      },
    });
  }

  return tag;
}

async function handleCreatePost(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const body = await request.json();
    const validatedData = createPostSchema.parse(body);

    // Check if anonymous or authenticated
    const isAnonymous = validatedData.isAnonymous || !session?.user;

    if (!isAnonymous && !session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get premium user boost value
    let priorityBoost = 0;
    if (!isAnonymous && session?.user?.isPremium) {
      priorityBoost = 10; // Premium users get +10 priority boost
    }

    // Use transaction for consistency with increased timeout (15 seconds)
    const result = await prisma.$transaction(async (tx) => {
      // Create post
      const post = await tx.post.create({
        data: {
          userId: isAnonymous ? null : session!.user.id,
          gameId: validatedData.gameId,
          gameName: validatedData.gameName,
          gameImage: validatedData.gameImage,
          platform: validatedData.platform,
          title: validatedData.title,
          content: validatedData.content,
          rating: validatedData.rating,
          isAnonymous,
          anonymousName: isAnonymous ? (validatedData.anonymousName || 'Anonymous') : null,
          priorityBoost,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
              isPremium: true,
              reviewColor: true,
            },
          },
          _count: {
            select: {
              likes: true,
            },
          },
        },
      });

      // Handle tags
      if (validatedData.tags && validatedData.tags.length > 0) {
        for (const tagName of validatedData.tags) {
          // Use transaction context for tag operations
          const tag = await getOrCreateTag(tagName, tx);

          // Create PostTag relation
          await tx.postTag.create({
            data: {
              postId: post.id,
              tagId: tag.id,
            },
          });

          // Increment tag count
          await tx.tag.update({
            where: { id: tag.id },
            data: { count: { increment: 1 } },
          });
        }
      }

      // Update game cache posts count
      await tx.gameCache.upsert({
        where: {
          gameId: validatedData.gameId,
        },
        update: {
          postsCount: { increment: 1 },
        },
        create: {
          gameId: validatedData.gameId,
          platform: validatedData.platform,
          name: validatedData.gameName,
          image: validatedData.gameImage,
          postsCount: 1,
        },
      });

      // Update user posts count if not anonymous
      if (!isAnonymous && session?.user) {
        await tx.user.update({
          where: { id: session.user.id },
          data: { postsCount: { increment: 1 } },
        });
      }

      return post;
    }, {
      timeout: 15000, // 15 seconds timeout
    });

    return NextResponse.json(result);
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
    const tag = searchParams.get('tag'); // Tag slug
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    const where: any = {
      isDeleted: false,
    };

    if (gameId) where.gameId = gameId;
    if (platform) where.platform = platform;
    if (userId) where.userId = userId;

    // Tag filtering
    if (tag) {
      where.postTags = {
        some: {
          tag: {
            slug: tag,
          },
        },
      };
    }

    const posts = await prisma.post.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            isPremium: true,
            reviewColor: true,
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
      orderBy: [
        {
          priorityBoost: 'desc',
        },
        {
          createdAt: 'desc',
        },
      ],
      take: limit,
    });

    // Transform response
    const postsWithLikes = posts.map((post) => ({
      ...post,
      isLiked: session?.user ? (post.likes as any[]).length > 0 : false,
      likes: undefined, // Remove the likes array from response
      tags: post.postTags.map((pt) => pt.tag), // Flatten tags
      postTags: undefined, // Remove postTags from response
    }));

    return NextResponse.json(postsWithLikes);
  } catch (error) {
    console.error('Get posts error:', error);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}

// Apply rate limiting to POST: 20 posts per hour
export const POST = withRateLimit(handleCreatePost, RateLimitPresets.write);

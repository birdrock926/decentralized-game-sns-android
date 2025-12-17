import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { withRateLimit } from '@/lib/with-rate-limit';
import { RateLimitPresets } from '@/lib/rate-limit';
import { parsePagination } from '@/lib/validators/pagination';


export const dynamic = 'force-dynamic';

const supportedLanguages = ['ja', 'en', 'ko', 'zh-CN', 'zh-TW', 'fr', 'de', 'es', 'pt', 'ru'] as const;
type SupportedLanguage = (typeof supportedLanguages)[number];

function normalizeLanguage(lang: string | null): SupportedLanguage {
  const lowered = (lang || '').toLowerCase();
  if (lowered.startsWith('ja')) return 'ja';
  if (lowered.startsWith('en')) return 'en';
  if (lowered.startsWith('ko')) return 'ko';
  if (lowered.startsWith('zh-cn')) return 'zh-CN';
  if (lowered.startsWith('zh-tw') || lowered.startsWith('zh-hk')) return 'zh-TW';
  if (lowered.startsWith('fr')) return 'fr';
  if (lowered.startsWith('de')) return 'de';
  if (lowered.startsWith('es')) return 'es';
  if (lowered.startsWith('pt')) return 'pt';
  if (lowered.startsWith('ru')) return 'ru';
  return 'ja';
}

const createPostSchema = z.object({
  gameId: z.string(),
  gameName: z.string(),
  gameImage: z.string().optional(),
  platform: z.enum(['steam']),
  title: z.string().min(1).max(100),
  content: z.string().min(1).max(2000),
  rating: z.number().min(1).max(5).optional(),
  tags: z.array(z.string()).max(10).optional(), // Tag names
  isAnonymous: z.boolean().optional(),
  anonymousName: z.string().min(1).max(50).optional(),
  language: z.enum(supportedLanguages).optional(),
  allowComments: z.boolean().optional(),
});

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
    const resolvedLanguage = normalizeLanguage(
      validatedData.language || request.headers.get('accept-language')
    );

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

    // Use transaction for consistency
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
          language: resolvedLanguage,
          isAnonymous,
          anonymousName: isAnonymous ? (validatedData.anonymousName || 'Anonymous') : null,
          priorityBoost,
          allowComments: validatedData.allowComments ?? true,
        },
      });

      // Handle tags
      if (validatedData.tags && validatedData.tags.length > 0) {
        for (const tagName of validatedData.tags) {
          const tag = await getOrCreateTag(tagName, tx);

          await tx.postTag.create({
            data: {
              postId: post.id,
              tagId: tag.id,
            },
          });

          await tx.tag.update({
            where: { id: tag.id },
            data: { count: { increment: 1 } },
          });
        }
      }

      // Update user posts count if not anonymous
      if (!isAnonymous && session?.user) {
        await tx.user.update({
          where: { id: session.user.id },
          data: { postsCount: { increment: 1 } },
        });
      }

      return post;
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

    const { page, limit } = parsePagination(searchParams);
    const skip = (page - 1) * limit;
    const fetchLimit = Math.min(limit * 3, 150); // widen pool for light randomization

    const gameId = searchParams.get('gameId');
    const platform = searchParams.get('platform');
    const userId = searchParams.get('userId');
    const tag = searchParams.get('tag'); // Tag slug
    const language = searchParams.get('language');

    const where: any = {
      isDeleted: false,
    };

    if (gameId) where.gameId = gameId;
    if (platform) where.platform = platform;
    if (userId) where.userId = userId;

    const andFilters: any[] = [];
    if (language && language !== 'all') {
      const normalized = normalizeLanguage(language);
      andFilters.push({
        OR: [
          { language: normalized },
          { language: null },
        ],
      });
    }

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

    if (andFilters.length > 0) {
      where.AND = andFilters;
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
      orderBy: [
        {
          priorityBoost: 'desc',
        },
        {
          createdAt: 'desc',
        },
      ],
      take: fetchLimit,
      skip,
    });

    // Keep most recent/high-priority few deterministic, lightly shuffle the rest for variety.
    const TOP_STICKY_COUNT = 5;
    const shuffled = [...posts];
    for (let i = shuffled.length - 1; i >= TOP_STICKY_COUNT; i--) {
      const j = Math.floor(Math.random() * (i - TOP_STICKY_COUNT + 1)) + TOP_STICKY_COUNT;
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    // Transform response
    const postsWithMeta = shuffled.slice(0, limit).map((post) => {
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

      return {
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
    });

    return NextResponse.json(postsWithMeta);
  } catch (error) {
    console.error('Get posts error:', error);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}

// Apply rate limiting to POST: 20 posts per hour
export const POST = withRateLimit(handleCreatePost, RateLimitPresets.write);

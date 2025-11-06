import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const createArticleSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/),
  excerpt: z.string().max(500).optional(),
  content: z.string().min(10),
  coverImage: z.string().url().optional(),
  isPublished: z.boolean().default(false),
  metaTitle: z.string().max(70).optional(),
  metaDescription: z.string().max(160).optional(),
  keywords: z.string().optional(),
  adPositions: z.array(z.number()).optional(), // Character positions for ad insertion
  tags: z.array(z.string()).max(10).optional(),
});

// Create or get tag by name
async function getOrCreateTag(name: string) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  let tag = await prisma.tag.findUnique({
    where: { slug },
  });

  if (!tag) {
    tag = await prisma.tag.create({
      data: {
        name,
        slug,
        count: 0,
      },
    });
  }

  return tag;
}

// CREATE Article
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only ADMIN and EDITOR can create articles
    if (session.user.role !== 'ADMIN' && session.user.role !== 'EDITOR') {
      return NextResponse.json(
        { error: 'Forbidden: Only admins and editors can create articles' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = createArticleSchema.parse(body);

    // Check if slug already exists
    const existingArticle = await prisma.article.findUnique({
      where: { slug: validatedData.slug },
    });

    if (existingArticle) {
      return NextResponse.json(
        { error: 'Slug already exists' },
        { status: 400 }
      );
    }

    // Use transaction for consistency
    const article = await prisma.$transaction(async (tx) => {
      // Create article
      const newArticle = await tx.article.create({
        data: {
          authorId: session.user.id,
          title: validatedData.title,
          slug: validatedData.slug,
          excerpt: validatedData.excerpt,
          content: validatedData.content,
          coverImage: validatedData.coverImage,
          isPublished: validatedData.isPublished,
          publishedAt: validatedData.isPublished ? new Date() : null,
          metaTitle: validatedData.metaTitle,
          metaDescription: validatedData.metaDescription,
          keywords: validatedData.keywords,
          adPositions: validatedData.adPositions
            ? JSON.stringify(validatedData.adPositions)
            : null,
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              image: true,
              role: true,
            },
          },
        },
      });

      // Handle tags
      if (validatedData.tags && validatedData.tags.length > 0) {
        for (const tagName of validatedData.tags) {
          const tag = await getOrCreateTag(tagName);

          // Create ArticleTag relation
          await tx.articleTag.create({
            data: {
              articleId: newArticle.id,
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

      return newArticle;
    });

    return NextResponse.json(article);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Create article error:', error);
    return NextResponse.json(
      { error: 'Failed to create article' },
      { status: 500 }
    );
  }
}

// GET Articles (list)
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const tag = searchParams.get('tag'); // Tag slug
    const authorId = searchParams.get('authorId');
    const published = searchParams.get('published'); // 'true' or 'false'

    const session = await getServerSession(authOptions);
    const isAdminOrEditor = session?.user?.role === 'ADMIN' || session?.user?.role === 'EDITOR';

    const where: any = {};

    // Only show published articles to non-admins/editors
    if (!isAdminOrEditor) {
      where.isPublished = true;
    } else if (published === 'true') {
      where.isPublished = true;
    } else if (published === 'false') {
      where.isPublished = false;
    }

    if (authorId) {
      where.authorId = authorId;
    }

    // Tag filtering
    if (tag) {
      where.articleTags = {
        some: {
          tag: {
            slug: tag,
          },
        },
      };
    }

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              image: true,
              role: true,
            },
          },
          articleTags: {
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
              images: true,
            },
          },
        },
        orderBy: {
          publishedAt: 'desc',
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.article.count({ where }),
    ]);

    // Transform response
    const transformedArticles = articles.map((article) => ({
      ...article,
      tags: article.articleTags.map((at) => at.tag),
      articleTags: undefined,
      adPositions: article.adPositions ? JSON.parse(article.adPositions) : [],
    }));

    return NextResponse.json({
      articles: transformedArticles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get articles error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}

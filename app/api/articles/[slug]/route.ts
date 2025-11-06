import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const updateArticleSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/).optional(),
  excerpt: z.string().max(500).optional(),
  content: z.string().min(10).optional(),
  coverImage: z.string().url().optional(),
  isPublished: z.boolean().optional(),
  metaTitle: z.string().max(70).optional(),
  metaDescription: z.string().max(160).optional(),
  keywords: z.string().optional(),
  adPositions: z.array(z.number()).optional(),
  tags: z.array(z.string()).max(10).optional(),
});

// GET Article by slug
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;
    const session = await getServerSession(authOptions);
    const isAdminOrEditor = session?.user?.role === 'ADMIN' || session?.user?.role === 'EDITOR';

    const article = await prisma.article.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
            role: true,
          },
        },
        images: {
          orderBy: { position: 'asc' },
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
      },
    });

    if (!article) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    // Only show unpublished articles to admins/editors or article author
    if (
      !article.isPublished &&
      (!isAdminOrEditor && session?.user?.id !== article.authorId)
    ) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    // Increment view count (only for published articles)
    if (article.isPublished) {
      await prisma.article.update({
        where: { id: article.id },
        data: { views: { increment: 1 } },
      });
    }

    // Transform response
    const transformedArticle = {
      ...article,
      tags: article.articleTags.map((at) => at.tag),
      articleTags: undefined,
      adPositions: article.adPositions ? JSON.parse(article.adPositions) : [],
    };

    return NextResponse.json(transformedArticle);
  } catch (error) {
    console.error('Get article error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch article' },
      { status: 500 }
    );
  }
}

// UPDATE Article
export async function PUT(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Find existing article
    const existingArticle = await prisma.article.findUnique({
      where: { slug },
    });

    if (!existingArticle) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    // Check permissions: ADMIN can edit any article, EDITOR can only edit their own
    const isAdmin = session.user.role === 'ADMIN';
    const isAuthor = existingArticle.authorId === session.user.id;

    if (!isAdmin && !isAuthor) {
      return NextResponse.json(
        { error: 'Forbidden: You can only edit your own articles' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = updateArticleSchema.parse(body);

    // Check if new slug conflicts with another article
    if (validatedData.slug && validatedData.slug !== slug) {
      const slugConflict = await prisma.article.findUnique({
        where: { slug: validatedData.slug },
      });

      if (slugConflict) {
        return NextResponse.json(
          { error: 'Slug already exists' },
          { status: 400 }
        );
      }
    }

    // Create or get tag by name
    const getOrCreateTag = async (name: string) => {
      const tagSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      let tag = await prisma.tag.findUnique({ where: { slug: tagSlug } });
      if (!tag) {
        tag = await prisma.tag.create({ data: { name, slug: tagSlug, count: 0 } });
      }
      return tag;
    };

    // Update article with transaction
    const updatedArticle = await prisma.$transaction(async (tx) => {
      const article = await tx.article.update({
        where: { id: existingArticle.id },
        data: {
          title: validatedData.title,
          slug: validatedData.slug,
          excerpt: validatedData.excerpt,
          content: validatedData.content,
          coverImage: validatedData.coverImage,
          isPublished: validatedData.isPublished,
          publishedAt: validatedData.isPublished && !existingArticle.isPublished
            ? new Date()
            : existingArticle.publishedAt,
          metaTitle: validatedData.metaTitle,
          metaDescription: validatedData.metaDescription,
          keywords: validatedData.keywords,
          adPositions: validatedData.adPositions
            ? JSON.stringify(validatedData.adPositions)
            : undefined,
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

      // Handle tags update
      if (validatedData.tags) {
        // Remove existing tags
        const existingTags = await tx.articleTag.findMany({
          where: { articleId: article.id },
          include: { tag: true },
        });

        for (const articleTag of existingTags) {
          await tx.articleTag.delete({ where: { id: articleTag.id } });
          await tx.tag.update({
            where: { id: articleTag.tagId },
            data: { count: { decrement: 1 } },
          });
        }

        // Add new tags
        for (const tagName of validatedData.tags) {
          const tag = await getOrCreateTag(tagName);
          await tx.articleTag.create({
            data: { articleId: article.id, tagId: tag.id },
          });
          await tx.tag.update({
            where: { id: tag.id },
            data: { count: { increment: 1 } },
          });
        }
      }

      return article;
    });

    return NextResponse.json(updatedArticle);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Update article error:', error);
    return NextResponse.json(
      { error: 'Failed to update article' },
      { status: 500 }
    );
  }
}

// DELETE Article
export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Find existing article
    const existingArticle = await prisma.article.findUnique({
      where: { slug },
    });

    if (!existingArticle) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    // Only ADMIN can delete articles
    if (session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Forbidden: Only admins can delete articles' },
        { status: 403 }
      );
    }

    // Delete article (cascade will handle related records)
    await prisma.article.delete({
      where: { id: existingArticle.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete article error:', error);
    return NextResponse.json(
      { error: 'Failed to delete article' },
      { status: 500 }
    );
  }
}

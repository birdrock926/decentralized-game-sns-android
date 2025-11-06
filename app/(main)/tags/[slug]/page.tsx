import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import TagPageClient from './TagPageClient';

interface TagPageProps {
  params: {
    slug: string;
  };
}

async function getTagData(slug: string) {
  const tag = await prisma.tag.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      count: true,
    },
  });

  return tag;
}

async function getTagPosts(tagId: string, session: any) {
  const posts = await prisma.post.findMany({
    where: {
      isDeleted: false,
      postTags: {
        some: {
          tagId,
        },
      },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          image: true,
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
    orderBy: {
      createdAt: 'desc',
    },
    take: 50,
  });

  return posts.map((post) => ({
    ...post,
    isLiked: session?.user ? (post.likes as any[]).length > 0 : false,
    likes: undefined,
    tags: post.postTags.map((pt) => pt.tag),
    postTags: undefined,
  }));
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const tag = await getTagData(params.slug);

  if (!tag) {
    return {
      title: 'Tag Not Found',
    };
  }

  return {
    title: `#${tag.name} - GameStats`,
    description: `${tag.name}タグの投稿一覧 (${tag.count}件)`,
  };
}

export default async function TagPage({ params }: TagPageProps) {
  const session = await getServerSession(authOptions);
  const tag = await getTagData(params.slug);

  if (!tag) {
    notFound();
  }

  const posts = await getTagPosts(tag.id, session);

  return <TagPageClient tag={tag} initialPosts={posts} />;
}

import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import UserProfileClient from './UserProfileClient';

interface UserPageProps {
  params: {
    userId: string;
  };
}

async function getUserData(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      image: true,
      bio: true,
      location: true,
      website: true,
      createdAt: true,
      postsCount: true,
      followersCount: true,
      followingCount: true,
    },
  });

  return user;
}

async function getUserPosts(userId: string) {
  const posts = await prisma.post.findMany({
    where: {
      userId,
      isDeleted: false,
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
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 20,
  });

  return posts.map((post) => ({
    ...post,
    tags: post.postTags.map((pt) => pt.tag),
    postTags: undefined,
  }));
}

export async function generateMetadata({ params }: UserPageProps): Promise<Metadata> {
  const user = await getUserData(params.userId);

  if (!user) {
    return {
      title: 'User Not Found',
    };
  }

  return {
    title: `${user.name || 'User'} - GameStats`,
    description: user.bio || `${user.name || 'User'}のプロフィール`,
  };
}

export default async function UserPage({ params }: UserPageProps) {
  const session = await getServerSession(authOptions);
  const user = await getUserData(params.userId);

  if (!user) {
    notFound();
  }

  const posts = await getUserPosts(params.userId);

  // Check if current user is following this user
  let isFollowing = false;
  if (session?.user) {
    const follow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: session.user.id,
          followingId: params.userId,
        },
      },
    });
    isFollowing = !!follow;
  }

  return (
    <UserProfileClient
      user={{ ...user, isFollowing }}
      initialPosts={posts}
      isOwnProfile={session?.user?.id === params.userId}
    />
  );
}

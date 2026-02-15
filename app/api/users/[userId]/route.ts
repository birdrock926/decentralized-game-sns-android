import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { z } from 'zod';

const updateProfileSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  bio: z.string().max(200).optional(),
  location: z.string().max(50).optional(),
  website: z.string().url().max(200).optional().or(z.literal('')),
  showSteamProfile: z.boolean().optional(),
});

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const { userId } = params;

    // Get user profile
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
        steamProfileUrl: true,
        showSteamProfile: true,
        useSteamAvatar: true,
        // Don't expose email, role, or ban status to others
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if current user is following this user
    let isFollowing = false;
    if (session?.user) {
      const follow = await prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: session.user.id,
            followingId: userId,
          },
        },
      });
      isFollowing = !!follow;
    }

    return NextResponse.json({
      ...user,
      steamProfileUrl:
        user.showSteamProfile || session?.user?.id === userId ? user.steamProfileUrl : null,
      useSteamAvatar: user.useSteamAvatar && (user.showSteamProfile || session?.user?.id === userId),
      isFollowing,
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    return NextResponse.json({ error: 'Failed to fetch user profile' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { userId } = params;

    // Users can only update their own profile
    if (session.user.id !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const validatedData = updateProfileSchema.parse(body);
    const { name, bio, location, website, showSteamProfile } = validatedData;

    if (showSteamProfile) {
      const steamLinked = await prisma.user.findUnique({
        where: { id: userId },
        select: { steamProfileUrl: true },
      });
      if (!steamLinked?.steamProfileUrl) {
        return NextResponse.json(
          { error: 'Steam account is not linked. Link Steam before enabling display.' },
          { status: 400 }
        );
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name !== undefined && { name }),
        ...(bio !== undefined && { bio }),
        ...(location !== undefined && { location }),
        ...(website !== undefined && { website }),
        ...(showSteamProfile !== undefined && { showSteamProfile }),
      },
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
        steamProfileUrl: true,
        showSteamProfile: true,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Update user profile error:', error);
    return NextResponse.json({ error: 'Failed to update user profile' }, { status: 500 });
  }
}

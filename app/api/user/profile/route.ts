import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateProfileSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  bio: z.string().max(200).optional(),
  location: z.string().max(50).optional(),
  website: z
    .string()
    .url('有効なURLを入力してください')
    .max(200)
    .optional()
    .or(z.literal('')),
  showSteamProfile: z.boolean().optional(),
  useSteamAvatar: z.boolean().optional(),
});

export const dynamic = 'force-dynamic';

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = updateProfileSchema.parse(body);

    // Require at least one field
    if (Object.keys(validatedData).length === 0) {
      return NextResponse.json({ error: 'No changes provided' }, { status: 400 });
    }

    if (validatedData.showSteamProfile) {
      const steamLinked = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { steamProfileUrl: true },
      });
      if (!steamLinked?.steamProfileUrl) {
        return NextResponse.json(
          { error: 'Steam account is not linked. Link Steam before enabling display.' },
          { status: 400 }
        );
      }
    }

    if (validatedData.useSteamAvatar) {
      const steamLinked = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { steamProfileUrl: true },
      });
      if (!steamLinked?.steamProfileUrl) {
        return NextResponse.json(
          { error: 'Steam account is not linked. Link Steam before enabling Steam avatar.' },
          { status: 400 }
        );
      }
    }

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...(validatedData.name !== undefined && { name: validatedData.name }),
        ...(validatedData.bio !== undefined && { bio: validatedData.bio || null }),
        ...(validatedData.location !== undefined && { location: validatedData.location || null }),
        ...(validatedData.website !== undefined && { website: validatedData.website || null }),
        ...(validatedData.showSteamProfile !== undefined && {
          showSteamProfile: validatedData.showSteamProfile,
        }),
        ...(validatedData.useSteamAvatar !== undefined && {
          useSteamAvatar: validatedData.useSteamAvatar,
        }),
      },
      select: {
        id: true,
        name: true,
        bio: true,
        location: true,
        website: true,
        steamProfileUrl: true,
        showSteamProfile: true,
        useSteamAvatar: true,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error('Update profile error:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only premium users can update premium settings
    if (!session.user.isPremium) {
      return NextResponse.json(
        { error: 'Premium subscription required' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { reviewColor, hideAds } = body;

    // Validate inputs
    const updateData: { reviewColor?: string; hideAds?: boolean } = {};

    if (reviewColor !== undefined) {
      // Validate hex color format
      if (!/^#[0-9A-F]{6}$/i.test(reviewColor)) {
        return NextResponse.json(
          { error: 'Invalid color format. Must be hex color (e.g., #FF5733)' },
          { status: 400 }
        );
      }
      updateData.reviewColor = reviewColor;
    }

    if (hideAds !== undefined) {
      if (typeof hideAds !== 'boolean') {
        return NextResponse.json(
          { error: 'hideAds must be a boolean' },
          { status: 400 }
        );
      }
      updateData.hideAds = hideAds;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'No valid fields to update' },
        { status: 400 }
      );
    }

    // Update user premium settings
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
      select: {
        id: true,
        reviewColor: true,
        hideAds: true,
      },
    });

    return NextResponse.json({
      success: true,
      user: updatedUser,
    });
  } catch (error) {
    console.error('Error updating premium settings:', error);
    return NextResponse.json(
      { error: 'Failed to update premium settings' },
      { status: 500 }
    );
  }
}

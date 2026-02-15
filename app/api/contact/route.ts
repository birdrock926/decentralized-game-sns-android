import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { withRateLimit } from '@/lib/with-rate-limit';
import { RateLimitPresets } from '@/lib/rate-limit';
import { z } from 'zod';

const contactSchema = z.object({
  type: z.enum(['BUG', 'FEATURE', 'ACCOUNT', 'PAYMENT', 'ABUSE', 'OTHER']),
  subject: z.string().min(3).max(120).trim(),
  message: z.string().min(10).max(1000).trim(),
});

export const dynamic = 'force-dynamic';

async function handleContact(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is banned (they can still submit account-related issues)
    if (session.user.isBanned) {
      // Only allow ACCOUNT type for banned users to appeal
      const body = await request.json();
      if (body.type !== 'ACCOUNT') {
        return NextResponse.json({ error: 'Your account is banned' }, { status: 403 });
      }
      const validated = contactSchema.parse(body);

      const meta = {
        userAgent: request.headers.get('user-agent') || '',
        ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '',
        locale: request.headers.get('accept-language') || '',
        path: request.headers.get('referer') || '',
      };

      await prisma.contactRequest.create({
        data: {
          userId: session.user.id,
          type: validated.type,
          subject: validated.subject,
          message: validated.message,
          meta: JSON.stringify(meta),
        },
      });

      return NextResponse.json({ success: true });
    }

    const body = await request.json();
    const validated = contactSchema.parse(body);

    const meta = {
      userAgent: request.headers.get('user-agent') || '',
      ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '',
      locale: request.headers.get('accept-language') || '',
      path: request.headers.get('referer') || '',
    };

    await prisma.contactRequest.create({
      data: {
        userId: session.user.id,
        type: validated.type,
        subject: validated.subject,
        message: validated.message,
        meta: JSON.stringify(meta),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Contact submit error:', error);
    return NextResponse.json({ error: 'Failed to submit contact request' }, { status: 500 });
  }
}

export const POST = withRateLimit(handleContact, RateLimitPresets.strict);

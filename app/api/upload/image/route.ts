import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { processImage, fileToBuffer, validateImage } from '@/lib/image-processing';
import { withRateLimit } from '@/lib/with-rate-limit';
import { RateLimitPresets } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

async function handleImageUpload(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    // Check authentication
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to upload images (ADMIN or MODERATOR)
    if (session.user.role !== 'ADMIN' && session.user.role !== 'MODERATOR') {
      return NextResponse.json(
        { error: 'Forbidden: Only admins and moderators can upload images' },
        { status: 403 }
      );
    }

    const contentType = request.headers.get('content-type');
    let buffer: Buffer;
    let fileName: string;
    let mimeType: string;

    // Support both multipart/form-data and JSON with base64
    if (contentType?.includes('application/json')) {
      // Base64 upload (for mobile apps)
      const body = await request.json();
      const { base64, fileName: providedFileName, mimeType: providedMimeType } = body;

      if (!base64) {
        return NextResponse.json({ error: 'base64 field is required' }, { status: 400 });
      }

      // Decode base64
      buffer = Buffer.from(base64, 'base64');
      fileName = providedFileName || `image-${Date.now()}.jpg`;
      mimeType = providedMimeType || 'image/jpeg';

      // Validate file size (10MB max)
      if (buffer.length > 10 * 1024 * 1024) {
        return NextResponse.json(
          { error: 'File size exceeds 10MB limit' },
          { status: 400 }
        );
      }

      // Validate mime type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(mimeType)) {
        return NextResponse.json(
          { error: 'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.' },
          { status: 400 }
        );
      }
    } else {
      // Multipart form-data upload (for web)
      const formData = await request.formData();
      const file = formData.get('file') as File | null;

      if (!file) {
        return NextResponse.json({ error: 'No file provided' }, { status: 400 });
      }

      // Validate image
      const validation = validateImage(file);
      if (!validation.valid) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }

      // Convert File to Buffer
      buffer = await fileToBuffer(file);
      fileName = file.name;
      mimeType = file.type;
    }

    // Process image (resize, optimize, create thumbnail)
    const processedImage = await processImage(buffer, fileName, {
      maxWidth: 1920,
      maxHeight: 1080,
      quality: 85,
      createThumbnail: true,
      thumbnailWidth: 400,
      thumbnailHeight: 300,
    });

    return NextResponse.json({
      success: true,
      image: processedImage,
    });
  } catch (error) {
    console.error('Image upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload image' },
      { status: 500 }
    );
  }
}

// Apply rate limiting: 5 uploads per hour
export const POST = withRateLimit(handleImageUpload, RateLimitPresets.upload);

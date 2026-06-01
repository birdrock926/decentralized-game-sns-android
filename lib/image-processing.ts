/**
 * Image processing utilities
 * Handles image upload, resizing, and storage
 *
 * Future: Replace local storage with OCI Object Storage or S3-compatible storage
 */

import sharp from 'sharp';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { randomBytes } from 'crypto';

export interface ProcessedImage {
  fileName: string;
  url: string;
  thumbnailFileName?: string;
  thumbnailUrl?: string;
  mimeType: string;
  size: number;
  width: number;
  height: number;
}

export interface ImageProcessingOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  createThumbnail?: boolean;
  thumbnailWidth?: number;
  thumbnailHeight?: number;
}

const DEFAULT_OPTIONS: ImageProcessingOptions = {
  maxWidth: 1920,
  maxHeight: 1080,
  quality: 85,
  createThumbnail: true,
  thumbnailWidth: 400,
  thumbnailHeight: 300,
};

/**
 * Generate unique filename
 */
export function generateFileName(originalName: string): string {
  const ext = path.extname(originalName);
  const random = randomBytes(16).toString('hex');
  const timestamp = Date.now();
  return `${timestamp}-${random}${ext}`;
}

/**
 * Ensure upload directory exists
 */
export async function ensureUploadDir(directory: string): Promise<void> {
  if (!existsSync(directory)) {
    await mkdir(directory, { recursive: true });
  }
}

/**
 * Process and resize image
 */
export async function processImage(
  buffer: Buffer,
  originalName: string,
  options: ImageProcessingOptions = {}
): Promise<ProcessedImage> {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  // Generate unique filename
  const fileName = generateFileName(originalName);
  const ext = path.extname(originalName).toLowerCase();

  // Determine mime type
  const mimeType = ext === '.png' ? 'image/png' :
                   ext === '.gif' ? 'image/gif' :
                   ext === '.webp' ? 'image/webp' : 'image/jpeg';

  // Process main image
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'articles');
  await ensureUploadDir(uploadDir);

  let sharpInstance = sharp(buffer);

  // Get original metadata
  const metadata = await sharpInstance.metadata();
  const originalWidth = metadata.width || 0;
  const originalHeight = metadata.height || 0;

  // Resize if needed
  if (originalWidth > opts.maxWidth! || originalHeight > opts.maxHeight!) {
    sharpInstance = sharpInstance.resize(opts.maxWidth, opts.maxHeight, {
      fit: 'inside',
      withoutEnlargement: true,
    });
  }

  // Apply quality settings
  if (mimeType === 'image/jpeg') {
    sharpInstance = sharpInstance.jpeg({ quality: opts.quality });
  } else if (mimeType === 'image/png') {
    sharpInstance = sharpInstance.png({ quality: opts.quality });
  } else if (mimeType === 'image/webp') {
    sharpInstance = sharpInstance.webp({ quality: opts.quality });
  }

  // Save main image
  const processedBuffer = await sharpInstance.toBuffer();
  const filePath = path.join(uploadDir, fileName);
  await writeFile(filePath, processedBuffer);

  // Get processed dimensions
  const processedMetadata = await sharp(processedBuffer).metadata();
  const width = processedMetadata.width || originalWidth;
  const height = processedMetadata.height || originalHeight;

  // Generate full URLs for mobile app compatibility
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const result: ProcessedImage = {
    fileName,
    url: `${baseUrl}/uploads/articles/${fileName}`,
    mimeType,
    size: processedBuffer.length,
    width,
    height,
  };

  // Create thumbnail if requested
  if (opts.createThumbnail) {
    const thumbnailFileName = `thumb-${fileName}`;
    const thumbnailPath = path.join(uploadDir, thumbnailFileName);

    await sharp(buffer)
      .resize(opts.thumbnailWidth, opts.thumbnailHeight, {
        fit: 'cover',
        position: 'center',
      })
      .jpeg({ quality: 75 })
      .toFile(thumbnailPath);

    result.thumbnailFileName = thumbnailFileName;
    result.thumbnailUrl = `${baseUrl}/uploads/articles/${thumbnailFileName}`;
  }

  return result;
}

/**
 * Validate image file
 */
export function validateImage(file: File): { valid: boolean; error?: string } {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.',
    };
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File size exceeds 10MB limit.',
    };
  }

  return { valid: true };
}

/**
 * Convert File to Buffer (for Node.js environment)
 */
export async function fileToBuffer(file: File): Promise<Buffer> {
  const arrayBuffer = await file.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

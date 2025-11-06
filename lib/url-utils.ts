/**
 * URL utility functions for mobile app compatibility
 * Converts relative URLs to absolute URLs
 */

/**
 * Get base URL from environment variable
 */
export function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
}

/**
 * Convert relative URL to absolute URL
 * If URL is already absolute, return as-is
 */
export function toAbsoluteUrl(url: string | null | undefined): string | null {
  if (!url) return null;

  // Already absolute URL
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  // Relative URL - convert to absolute
  const baseUrl = getBaseUrl();
  return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
}

/**
 * Convert multiple URLs to absolute URLs
 */
export function toAbsoluteUrls<T extends Record<string, any>>(
  obj: T,
  urlFields: (keyof T)[]
): T {
  const result = { ...obj };

  for (const field of urlFields) {
    if (typeof result[field] === 'string') {
      result[field] = toAbsoluteUrl(result[field] as string) as T[keyof T];
    }
  }

  return result;
}

/**
 * Convert nested object URLs to absolute URLs
 */
export function convertNestedUrls<T extends Record<string, any>>(
  obj: T,
  config: {
    [K in keyof T]?: boolean | string[];
  }
): T {
  const result = { ...obj };

  for (const [key, value] of Object.entries(config)) {
    if (value === true) {
      // Simple field
      result[key as keyof T] = toAbsoluteUrl(result[key as keyof T] as string) as T[keyof T];
    } else if (Array.isArray(value)) {
      // Nested object
      const nestedObj = result[key as keyof T];
      if (nestedObj && typeof nestedObj === 'object') {
        result[key as keyof T] = toAbsoluteUrls(nestedObj, value as any) as T[keyof T];
      }
    }
  }

  return result;
}

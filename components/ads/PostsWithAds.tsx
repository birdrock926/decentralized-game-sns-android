'use client';

import { ReactNode } from 'react';
import NativeAd from './NativeAd';

interface PostsWithAdsProps {
  children: ReactNode[];
  adFrequency?: number; // Show ad every N posts
  adSlot?: string;
}

export default function PostsWithAds({
  children,
  adFrequency = 3,
  adSlot,
}: PostsWithAdsProps) {
  const postsWithAds: ReactNode[] = [];

  children.forEach((child, index) => {
    // Add the post
    postsWithAds.push(child);

    // Add ad after every N posts (but not after the last post)
    if ((index + 1) % adFrequency === 0 && index < children.length - 1) {
      postsWithAds.push(
        <div key={`ad-${index}`} className="my-4">
          <NativeAd slot={adSlot} />
        </div>
      );
    }
  });

  return <>{postsWithAds}</>;
}

'use client';

import { Suspense } from 'react';
import GamePageContent from './GamePageContent';
import Loading from '@/components/ui/Loading';

export default function GamePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loading size="lg" text="読み込み中..." />
        </div>
      }
    >
      <GamePageContent />
    </Suspense>
  );
}

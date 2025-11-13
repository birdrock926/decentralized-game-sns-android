'use client';

import Link from 'next/link';
import { Bell } from 'lucide-react';

export default function NativeHeader() {
  return (
    <header className="sticky top-0 z-30 bg-dark-800 border-b border-dark-700 px-4 py-3">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold gradient-text">GameStats</h1>
        <Link href="/notifications" className="relative">
          <Bell className="w-6 h-6 text-gray-400 hover:text-gray-200 transition-colors" />
        </Link>
      </div>
    </header>
  );
}

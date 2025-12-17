'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, FileText, Settings } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

export default function BottomNav() {
  const pathname = usePathname();
  const { t } = useTranslation();

  const navItems = [
    {
      href: '/',
      icon: Home,
      label: t('nav.home'),
      active: pathname === '/' || pathname === '/feed',
    },
    {
      href: '/games',
      icon: Search,
      label: t('nav.games'),
      active: pathname.startsWith('/games'),
    },
    {
      href: '/posts',
      icon: FileText,
      label: t('nav.posts'),
      active: pathname.startsWith('/posts'),
    },
    {
      href: '/settings',
      icon: Settings,
      label: t('nav.settings'),
      active: pathname.startsWith('/settings'),
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass border-t border-dark-700 pb-safe">
      <div className="flex items-center justify-around h-16 px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 flex-1 h-full transition-colors ${
                item.active
                  ? 'text-primary-400'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              <Icon size={24} className={item.active ? 'text-primary-400' : ''} />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, Menu, Search, User, LogOut, Settings, Shield } from 'lucide-react';
import { useState } from 'react';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import NotificationPanel from './NotificationPanel';
import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import { useTranslation } from '@/lib/i18n';
import { isNative } from '@/lib/platform';

interface Notification {
  id: string;
  isRead: boolean;
}

export default function Header() {
  const { data: session } = useSession();
  const router = useRouter();
  const { t } = useTranslation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Fetch notifications to check for unread ones
  const { data: notifications } = useQuery<Notification[]>({
    queryKey: ['notifications'],
    queryFn: async () => {
      const response = await apiClient.get('/api/notifications');
      return response.data;
    },
    enabled: !!session,
  });

  const hasUnreadNotifications = notifications?.some(n => !n.isRead) || false;

  return (
    <header className="sticky top-0 z-30 glass border-b border-dark-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
              <span className="text-2xl font-bold text-white">G</span>
            </div>
            <span className="text-xl font-bold gradient-text hidden sm:block">
              GameStats
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/games" className="text-gray-300 hover:text-white transition-colors">
              {t('nav.games')}
            </Link>
            <Link href="/posts" className="text-gray-300 hover:text-white transition-colors">
              {t('nav.posts')}
            </Link>
            {!isNative() && (
              <Link href="/trending" className="text-gray-300 hover:text-white transition-colors">
                {t('nav.trending')}
              </Link>
            )}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-4">
            {session ? (
              <>
                {/* Notifications */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="relative p-2 text-gray-400 hover:text-white transition-colors"
                  >
                    <Bell size={24} />
                    {hasUnreadNotifications && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                    )}
                  </button>

                  <AnimatePresence>
                    {showNotifications && (
                      <NotificationPanel onClose={() => setShowNotifications(false)} />
                    )}
                  </AnimatePresence>
                </div>

                {/* User menu */}
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2"
                  >
                    <Avatar
                      src={session.user?.image}
                      alt={session.user?.name || 'User'}
                      size="md"
                    />
                  </button>

                  <AnimatePresence>
                    {showUserMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute right-0 mt-2 w-56 glass rounded-lg shadow-xl border border-dark-700 overflow-hidden"
                      >
                        <div className="p-4 border-b border-dark-700">
                          <p className="font-medium text-white">{session.user?.name}</p>
                          <p className="text-sm text-gray-400">{session.user?.email}</p>
                        </div>
                        <div className="py-2">
                          <button
                            onClick={() => {
                              setShowUserMenu(false);
                              router.push(`/users/${session.user.id}`);
                            }}
                            className="flex items-center gap-2 w-full px-4 py-2 text-gray-300 hover:bg-dark-700 transition-colors"
                          >
                            <User size={18} />
                            <span>{t('nav.profile')}</span>
                          </button>
                          <button
                            onClick={() => {
                              setShowUserMenu(false);
                              router.push('/settings');
                            }}
                            className="flex items-center gap-2 w-full px-4 py-2 text-gray-300 hover:bg-dark-700 transition-colors"
                          >
                            <Settings size={18} />
                            <span>{t('nav.settings')}</span>
                          </button>
                          {session.user.role === 'ADMIN' && (
                            <button
                              onClick={() => {
                                setShowUserMenu(false);
                                router.push('/admin');
                              }}
                              className="flex items-center gap-2 w-full px-4 py-2 text-primary-400 hover:bg-dark-700 transition-colors"
                            >
                              <Shield size={18} />
                              <span>{t('nav.admin')}</span>
                            </button>
                          )}
                          <button
                            onClick={() => signOut()}
                            className="flex items-center gap-2 w-full px-4 py-2 text-red-400 hover:bg-dark-700 transition-colors"
                          >
                            <LogOut size={18} />
                            <span>{t('nav.logout')}</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <Link href="/auth/signin">
                <Button variant="primary" size="sm">
                  {t('nav.login')}
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

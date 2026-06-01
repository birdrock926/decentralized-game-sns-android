'use client';

import Link from 'next/link';
import { useTranslation } from '@/lib/i18n';
import { isNative } from '@/lib/platform';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-dark-700 bg-dark-900/50 backdrop-blur-sm mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-lg font-bold text-white mb-4">GameStats</h3>
            <p className="text-sm text-gray-400">
              ゲームの統計情報とコミュニティ推薦を共有するプラットフォーム
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-300 mb-4">{t('nav.games')}</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/games" className="text-sm text-gray-400 hover:text-white transition-colors">
                  {t('nav.games')}
                </Link>
              </li>
              <li>
                <Link href="/posts" className="text-sm text-gray-400 hover:text-white transition-colors">
                  {t('nav.posts')}
                </Link>
              </li>
              {!isNative() && (
                <li>
                  <Link href="/trending" className="text-sm text-gray-400 hover:text-white transition-colors">
                    {t('nav.trending')}
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-sm font-semibold text-gray-300 mb-4">{t('footer.terms')}</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/terms" className="text-sm text-gray-400 hover:text-white transition-colors">
                  {t('footer.terms')}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-sm text-gray-400 hover:text-white transition-colors">
                  {t('footer.privacy')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-semibold text-gray-300 mb-4">{t('settings.support')}</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="text-sm text-gray-400 hover:text-white transition-colors">
                  {t('footer.about')}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm text-gray-400 hover:text-white transition-colors">
                  {t('footer.contact')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-dark-700">
          <p className="text-center text-sm text-gray-500">
            © {new Date().getFullYear()} GameStats. All rights reserved.
          </p>

          {/* Steam商標表記 */}
          <div className="mt-4 text-center text-xs text-gray-600">
            <p className="mb-1">
              Steam及びSteamロゴは、米国およびその他の国におけるValve Corporationの商標または登録商標です。
            </p>
            <p>
              Steam and the Steam logo are trademarks and/or registered trademarks of Valve Corporation in the U.S. and/or other countries.
            </p>
            <p className="mt-1">
              当サービスはValve Corporation及びSteamと提携・承認・スポンサーではありません。
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

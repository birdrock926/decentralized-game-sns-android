import Link from 'next/link';

export default function Footer() {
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
            <h3 className="text-sm font-semibold text-gray-300 mb-4">サービス</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/games" className="text-sm text-gray-400 hover:text-white transition-colors">
                  ゲーム検索
                </Link>
              </li>
              <li>
                <Link href="/posts" className="text-sm text-gray-400 hover:text-white transition-colors">
                  投稿一覧
                </Link>
              </li>
              <li>
                <Link href="/trending" className="text-sm text-gray-400 hover:text-white transition-colors">
                  トレンド
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-sm font-semibold text-gray-300 mb-4">法的情報</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/terms" className="text-sm text-gray-400 hover:text-white transition-colors">
                  利用規約
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-sm text-gray-400 hover:text-white transition-colors">
                  プライバシーポリシー
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-semibold text-gray-300 mb-4">サポート</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="text-sm text-gray-400 hover:text-white transition-colors">
                  このサイトについて
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm text-gray-400 hover:text-white transition-colors">
                  お問い合わせ
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-dark-700">
          <p className="text-center text-sm text-gray-500">
            © {new Date().getFullYear()} GameStats. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

import Card from '@/components/ui/Card';
import { Info, Github, Twitter, Heart } from 'lucide-react';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Info className="text-primary-500" size={32} />
          <h1 className="text-4xl font-bold">
            <span className="gradient-text">アプリについて</span>
          </h1>
        </div>

        <div className="space-y-6">
          <Card className="p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-accent-500 rounded-2xl flex items-center justify-center">
                <span className="text-4xl font-bold text-white">G</span>
              </div>
              <div>
                <h2 className="text-3xl font-bold gradient-text">GameStats</h2>
                <p className="text-gray-400">Version 1.0.0</p>
              </div>
            </div>

            <div className="prose prose-invert max-w-none">
              <p className="text-gray-300 mb-4">
                GameStatsは、Steam、Itch.ioのゲーム同接数をリアルタイムで検索し、
                ゲームの推薦を共有できるソーシャルプラットフォームです。
              </p>

              <p className="text-gray-300 mb-6">
                ゲーマーが集まり、お気に入りのゲームを共有し、新しいゲームを発見できる場所を提供することを目指しています。
              </p>

              <h3 className="text-2xl font-bold mb-4 mt-8">主な機能</h3>
              <ul className="list-disc pl-6 text-gray-300 space-y-2 mb-6">
                <li>リアルタイムゲーム同接数検索</li>
                <li>ゲーム推薦投稿システム</li>
                <li>いいね・コメント機能</li>
                <li>通報機能で健全なコミュニティ</li>
                <li>Twitter連携で簡単シェア</li>
                <li>通知システム</li>
              </ul>

              <h3 className="text-2xl font-bold mb-4 mt-8">技術スタック</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                <div className="p-3 bg-dark-900/50 rounded-lg">
                  <p className="font-bold text-primary-400">Next.js 14</p>
                  <p className="text-sm text-gray-400">フロントエンド</p>
                </div>
                <div className="p-3 bg-dark-900/50 rounded-lg">
                  <p className="font-bold text-primary-400">TypeScript</p>
                  <p className="text-sm text-gray-400">型安全性</p>
                </div>
                <div className="p-3 bg-dark-900/50 rounded-lg">
                  <p className="font-bold text-primary-400">Prisma</p>
                  <p className="text-sm text-gray-400">ORM</p>
                </div>
                <div className="p-3 bg-dark-900/50 rounded-lg">
                  <p className="font-bold text-primary-400">NextAuth</p>
                  <p className="text-sm text-gray-400">認証</p>
                </div>
                <div className="p-3 bg-dark-900/50 rounded-lg">
                  <p className="font-bold text-primary-400">Tailwind CSS</p>
                  <p className="text-sm text-gray-400">スタイリング</p>
                </div>
                <div className="p-3 bg-dark-900/50 rounded-lg">
                  <p className="font-bold text-primary-400">Framer Motion</p>
                  <p className="text-sm text-gray-400">アニメーション</p>
                </div>
              </div>

              <h3 className="text-2xl font-bold mb-4 mt-8">バージョン履歴</h3>
              <div className="space-y-4">
                <div className="p-4 bg-dark-900/50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-bold text-primary-400">v1.0.0</span>
                    <span className="text-sm text-gray-400">2025年1月1日</span>
                  </div>
                  <ul className="list-disc pl-6 text-gray-300 text-sm space-y-1">
                    <li>初回リリース</li>
                    <li>ゲーム検索機能</li>
                    <li>投稿・いいね・通報機能</li>
                    <li>管理画面</li>
                    <li>通知システム</li>
                  </ul>
                </div>
              </div>

              <h3 className="text-2xl font-bold mb-4 mt-8">ライセンス</h3>
              <p className="text-gray-300 mb-4">
                本アプリケーションはMITライセンスの下で公開されています。
              </p>

              <h3 className="text-2xl font-bold mb-4 mt-8">クレジット</h3>
              <div className="space-y-2 text-gray-300">
                <p>• ゲーム情報: Steam Web API</p>
                <p>• アイコン: Lucide Icons</p>
                <p>• フォント: システムフォント</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">リンク</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link href="/terms">
                <div className="p-4 bg-dark-900/50 rounded-lg hover:bg-dark-700/50 transition-colors cursor-pointer">
                  <p className="font-bold mb-1">利用規約</p>
                  <p className="text-sm text-gray-400">サービス利用のルール</p>
                </div>
              </Link>

              <Link href="/privacy">
                <div className="p-4 bg-dark-900/50 rounded-lg hover:bg-dark-700/50 transition-colors cursor-pointer">
                  <p className="font-bold mb-1">プライバシーポリシー</p>
                  <p className="text-sm text-gray-400">個人情報の取り扱い</p>
                </div>
              </Link>

              <Link href="/contact">
                <div className="p-4 bg-dark-900/50 rounded-lg hover:bg-dark-700/50 transition-colors cursor-pointer">
                  <p className="font-bold mb-1">お問い合わせ</p>
                  <p className="text-sm text-gray-400">質問やフィードバック</p>
                </div>
              </Link>

              <a href="https://github.com/yourusername/gamestats" target="_blank" rel="noopener noreferrer">
                <div className="p-4 bg-dark-900/50 rounded-lg hover:bg-dark-700/50 transition-colors cursor-pointer">
                  <div className="flex items-center gap-2 mb-1">
                    <Github size={20} />
                    <p className="font-bold">GitHub</p>
                  </div>
                  <p className="text-sm text-gray-400">ソースコード</p>
                </div>
              </a>
            </div>
          </Card>

          <Card className="p-6 text-center">
            <Heart className="text-red-500 mx-auto mb-4" size={48} />
            <p className="text-gray-300 mb-2">
              GameStatsを使っていただきありがとうございます
            </p>
            <p className="text-sm text-gray-400">
              © 2025 GameStats. All rights reserved.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

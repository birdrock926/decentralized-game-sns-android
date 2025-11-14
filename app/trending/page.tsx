import { headers } from 'next/headers';
import Link from 'next/link';
import Image from 'next/image';
import { TrendingUp, Users } from 'lucide-react';
import Card from '@/components/ui/Card';
import { SteamClient } from '@/lib/steam-client';
import { formatNumber } from '@/lib/utils';

// 人気ゲームID
const POPULAR_GAME_IDS = [
  '730',     // CS2
  '570',     // Dota 2
  '440',     // TF2
  '1172470', // Apex Legends
  '1245620', // Elden Ring
  '271590',  // GTA V
  '1938090', // Call of Duty
  '252490',  // Rust
  '578080',  // PUBG
  '2357570', // Helldivers 2
];

export default async function TrendingPage() {
  // サーバー側でAccept-Languageヘッダーを取得
  const headersList = headers();
  const acceptLanguage = headersList.get('accept-language') || 'ja';

  // Steam APIから直接データを取得（API Routeを経由しない）
  const games = await SteamClient.batchGetGames(POPULAR_GAME_IDS, acceptLanguage);

  // プレイヤー数でソート
  const sorted = games.sort((a, b) => {
    const aPlayers = a.currentPlayers || 0;
    const bPlayers = b.currentPlayers || 0;
    return bPlayers - aPlayers;
  });

  const trendingGames = sorted.slice(0, 9);

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
            <TrendingUp className="text-accent-500" size={40} />
            トレンドゲーム
          </h1>
          <p className="text-gray-400">
            現在最も多くプレイされているゲーム
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trendingGames.map((game, index) => (
            <Link
              key={game.id}
              href={`/game?platform=${game.platform}&id=${game.id}`}
              className="group"
            >
              <Card className="overflow-hidden hover:ring-2 hover:ring-primary-500 transition-all duration-200">
                <div className="relative h-48 w-full">
                  {game.image && (
                    <Image
                      src={game.image}
                      alt={game.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  )}
                  <div className="absolute top-2 left-2 bg-accent-500 text-white font-bold px-3 py-1 rounded-full text-sm">
                    #{index + 1}
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="font-bold text-lg mb-2 group-hover:text-primary-400 transition-colors">
                    {game.name}
                  </h3>

                  <div className="flex items-center gap-2 text-gray-400">
                    <Users size={18} className="text-primary-500" />
                    <span className="font-semibold text-white">
                      {game.currentPlayers
                        ? formatNumber(game.currentPlayers)
                        : 'N/A'}
                    </span>
                    <span className="text-sm">プレイヤー</span>
                  </div>

                  {game.price && (
                    <div className="mt-2 text-sm text-gray-400">
                      価格: <span className="text-green-400 font-semibold">{game.price}</span>
                    </div>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

// 5分ごとに再検証
export const revalidate = 300;
export const dynamic = 'force-dynamic';

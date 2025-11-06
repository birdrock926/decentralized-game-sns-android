import { headers } from 'next/headers';
import Link from 'next/link';
import Image from 'next/image';
import { Tag, TrendingDown, Percent } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { prisma } from '@/lib/prisma';
import { SteamClient } from '@/lib/steam-client';

export default async function SalesPage() {
  // セール中のゲームを取得（価格履歴から）
  const salesRecords = await prisma.priceHistory.findMany({
    where: {
      platform: 'steam',
      discount: {
        not: null,
        gt: 0,
      },
    },
    orderBy: {
      discount: 'desc',
    },
    take: 30,
    distinct: ['gameId'],
  });

  // ゲーム詳細を取得
  const headersList = headers();
  const acceptLanguage = headersList.get('accept-language') || 'ja';

  const gamesWithDetails = await Promise.all(
    salesRecords.slice(0, 12).map(async (record) => {
      const details = await SteamClient.getGameDetails(record.gameId, acceptLanguage);
      return {
        ...details,
        discount: record.discount,
        originalPrice: record.originalPrice,
      };
    })
  );

  const validGames = gamesWithDetails.filter((game) => game.id);

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
            <Tag className="text-accent-500" size={40} />
            セール中のゲーム
          </h1>
          <p className="text-gray-400">
            お得なセール情報をチェックして、お気に入りのゲームを見つけよう
          </p>
        </div>

        {validGames.length === 0 ? (
          <Card className="p-12 text-center">
            <Percent size={48} className="mx-auto mb-4 text-gray-600" />
            <p className="text-gray-400">現在セール中のゲームはありません</p>
            <p className="text-sm text-gray-500 mt-2">
              価格履歴が蓄積されると、セール情報が表示されます
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {validGames.map((game) => (
              <Link
                key={game.id}
                href={`/games/${game.platform}/${game.id}`}
                className="group"
              >
                <Card className="overflow-hidden hover:ring-2 hover:ring-accent-500 transition-all duration-200">
                  <div className="relative h-48 w-full">
                    {game.image && (
                      <Image
                        src={game.image}
                        alt={game.name || 'Game'}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    )}
                    {game.discount && (
                      <div className="absolute top-2 right-2 bg-red-500 text-white font-bold px-3 py-1 rounded-lg shadow-lg">
                        -{game.discount}%
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <h3 className="font-bold text-lg mb-2 group-hover:text-primary-400 transition-colors line-clamp-2">
                      {game.name || 'Unknown Game'}
                    </h3>

                    <div className="flex items-center gap-2 mb-2">
                      {game.genres?.slice(0, 2).map((genre) => (
                        <Badge key={genre} variant="secondary" className="text-xs">
                          {genre}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        {game.originalPrice && (
                          <p className="text-sm text-gray-500 line-through">
                            {game.originalPrice}
                          </p>
                        )}
                        <p className="text-xl font-bold text-accent-400">
                          {game.price || '価格情報なし'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-accent-500">
                        <TrendingDown size={20} />
                        <span className="text-sm font-semibold">お得!</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {/* Info Section */}
        <div className="mt-12 p-6 bg-dark-800/50 rounded-lg border border-dark-700">
          <h3 className="text-lg font-bold mb-2">💡 セール情報について</h3>
          <ul className="text-sm text-gray-400 space-y-2">
            <li>• セール情報は価格履歴データから自動的に検出されます</li>
            <li>• ゲームページにアクセスすると、価格が自動記録されます</li>
            <li>• より多くのゲームを閲覧すると、セール情報が充実します</li>
            <li>• 割引率が高い順に表示されます</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// 5分ごとに再検証
export const revalidate = 300;
export const dynamic = 'force-dynamic';

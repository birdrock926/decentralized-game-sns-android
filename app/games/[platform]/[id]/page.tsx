import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { SteamClient } from '@/lib/steam-client';
import GameDetailClient from '@/components/games/GameDetailClient';
import Loading from '@/components/ui/Loading';
import Card from '@/components/ui/Card';

export default async function GameDetailsPage({
  params,
}: {
  params: { platform: string; id: string };
}) {
  // サーバー側でAccept-Languageヘッダーを取得
  const headersList = headers();
  const acceptLanguage = headersList.get('accept-language') || 'ja';

  // Steam APIから直接データを取得（API Routeを経由しない）
  if (params.platform !== 'steam' && params.platform !== 'itch') {
    notFound();
  }

  let game = null;

  if (params.platform === 'steam') {
    game = await SteamClient.getGameDetails(params.id, acceptLanguage);
  } else {
    // Itch.io は将来的に実装
    notFound();
  }

  if (!game) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-gray-400">ゲームが見つかりませんでした</p>
        </Card>
      </div>
    );
  }

  return <GameDetailClient game={game} />;
}

// 動的ページとして設定
export const dynamic = 'force-dynamic';

'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { SteamClient } from '@/lib/steam-client';
import GameDetailClient from '@/components/games/GameDetailClient';
import Loading from '@/components/ui/Loading';
import Card from '@/components/ui/Card';
import { GameData } from '@/lib/steam-client';

// 人気ゲームのIDリスト（静的生成用）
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

// 静的パラメータ生成（静的ビルド用）
export async function generateStaticParams() {
  return POPULAR_GAME_IDS.map((id) => ({
    platform: 'steam',
    id: id,
  }));
}

// リストにないゲームIDでもクライアントサイドで動的にデータ取得可能にする
export const dynamicParams = true;

export default function GameDetailsPage() {
  const params = useParams();
  const platform = params.platform as string;
  const id = params.id as string;
  const [game, setGame] = useState<GameData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchGame = async () => {
      // クライアント側で言語を検出
      const language = navigator.language || 'ja';

      if (platform !== 'steam') {
        setError(true);
        setIsLoading(false);
        return;
      }

      try {
        let gameData = null;

        if (platform === 'steam') {
          // クライアント側から直接Steam APIを呼び出し（サーバーを経由しない）
          gameData = await SteamClient.getGameDetails(id, language);
        } else {
          // 他のプラットフォームは将来的に実装
          setError(true);
        }

        if (gameData) {
          setGame(gameData);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error('Failed to fetch game:', err);
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGame();
  }, [platform, id]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" text="ゲーム情報を読み込み中..." />
      </div>
    );
  }

  if (error || !game) {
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

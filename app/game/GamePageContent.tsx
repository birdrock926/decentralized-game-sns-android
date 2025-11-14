'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SteamClient } from '@/lib/steam-client';
import GameDetailClient from '@/components/games/GameDetailClient';
import Loading from '@/components/ui/Loading';
import Card from '@/components/ui/Card';
import { GameData } from '@/lib/steam-client';

export default function GamePageContent() {
  const searchParams = useSearchParams();
  const platform = searchParams.get('platform') || 'steam';
  const id = searchParams.get('id') || '';
  const [game, setGame] = useState<GameData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) {
      setError(true);
      setIsLoading(false);
      return;
    }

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
          // クライアント側から直接Steam APIを呼び出し
          gameData = await SteamClient.getGameDetails(id, language);
        } else {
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

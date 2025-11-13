/**
 * Steam プレイヤー数 API プロキシ
 * CORS問題を回避するためにサーバー側でSteam APIを呼び出す
 */

import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

export async function GET(
  request: NextRequest,
  { params }: { params: { appId: string } }
) {
  const appId = params.appId;

  try {
    const response = await axios.get(
      `https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${appId}`
    );

    return NextResponse.json({
      playerCount: response.data.response.player_count,
    });
  } catch (error) {
    console.error('Error fetching Steam player count:', error);
    return NextResponse.json(
      { error: 'Failed to fetch player count' },
      { status: 500 }
    );
  }
}

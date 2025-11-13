/**
 * Cloudflare Workers - Steam API Proxy with Cache
 *
 * Web版のSteam APIリクエストをキャッシュ付きでプロキシします。
 *
 * デプロイ方法:
 * 1. Cloudflare ダッシュボード → Workers & Pages
 * 2. 「Create application」→「Create Worker」
 * 3. このスクリプトをコピー＆ペースト
 * 4. デプロイ
 *
 * 環境変数（.env）に以下を追加:
 * NEXT_PUBLIC_STEAM_PROXY_URL=https://your-worker.workers.dev
 */

// キャッシュ時間（秒）
const CACHE_TIMES = {
  search: 1800,        // 30分
  gameDetails: 1800,   // 30分
  playerCount: 300,    // 5分（頻繁に変わる）
  reviews: 3600,       // 1時間
};

// CORSヘッダー
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request));
});

async function handleRequest(request) {
  // OPTIONSリクエスト（プリフライト）の処理
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      headers: CORS_HEADERS,
    });
  }

  const url = new URL(request.url);
  const path = url.pathname;

  try {
    // ルーティング
    if (path === '/search') {
      return await handleSearch(url);
    } else if (path.startsWith('/game-details/')) {
      return await handleGameDetails(url, path);
    } else if (path.startsWith('/player-count/')) {
      return await handlePlayerCount(url, path);
    } else if (path.startsWith('/reviews/')) {
      return await handleReviews(url, path);
    } else {
      return jsonResponse({ error: 'Not Found' }, 404);
    }
  } catch (error) {
    return jsonResponse({ error: error.message }, 500);
  }
}

/**
 * ゲーム検索
 */
async function handleSearch(url) {
  const query = url.searchParams.get('query');
  const limit = url.searchParams.get('limit') || '10';
  const language = url.searchParams.get('language') || 'japanese';

  if (!query) {
    return jsonResponse({ error: 'Query parameter is required' }, 400);
  }

  const cacheKey = `search:${query}:${limit}:${language}`;
  const cached = await getCache(cacheKey);
  if (cached) {
    return jsonResponse(cached, 200, true);
  }

  const steamUrl = `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(query)}&l=${language}&cc=JP`;
  const response = await fetch(steamUrl);
  const data = await response.json();

  const items = data.items?.slice(0, parseInt(limit)) || [];
  const games = items.map(item => ({
    id: item.id.toString(),
    platform: 'steam',
    name: item.name,
    image: item.tiny_image,
    price: item.price?.final_formatted,
  }));

  await setCache(cacheKey, games, CACHE_TIMES.search);
  return jsonResponse(games);
}

/**
 * ゲーム詳細
 */
async function handleGameDetails(url, path) {
  const appId = path.split('/')[2];
  const language = url.searchParams.get('language') || 'japanese';

  const cacheKey = `game-details:${appId}:${language}`;
  const cached = await getCache(cacheKey);
  if (cached) {
    return jsonResponse(cached, 200, true);
  }

  // 並列で3つのAPIを呼び出す
  const [detailsResponse, playerCountResponse, reviewsResponse] = await Promise.all([
    fetch(`https://store.steampowered.com/api/appdetails?appids=${appId}&l=${language}`),
    fetch(`https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${appId}`).catch(() => null),
    fetch(`https://store.steampowered.com/appreviews/${appId}?json=1&num_per_page=0`).catch(() => null),
  ]);

  const detailsData = await detailsResponse.json();
  const gameData = detailsData[appId];

  if (!gameData || !gameData.success) {
    return jsonResponse({ error: 'Game not found' }, 404);
  }

  const data = gameData.data;

  // プレイヤー数
  let playerCount = undefined;
  if (playerCountResponse && playerCountResponse.ok) {
    const playerData = await playerCountResponse.json();
    playerCount = playerData.response?.player_count;
  }

  // レビュー情報
  let reviews = undefined;
  if (reviewsResponse && reviewsResponse.ok) {
    const reviewData = await reviewsResponse.json();
    if (reviewData.success && reviewData.query_summary) {
      const summary = reviewData.query_summary;
      const totalReviews = summary.total_reviews;
      const totalPositive = summary.total_positive;

      reviews = {
        score: summary.review_score,
        scoreDescription: summary.review_score_desc,
        totalPositive: summary.total_positive,
        totalNegative: summary.total_negative,
        totalReviews: totalReviews,
        positivePercentage: totalReviews > 0 ? Math.round((totalPositive / totalReviews) * 100) : 0,
      };
    }
  }

  const result = {
    id: appId,
    platform: 'steam',
    name: data.name,
    description: data.short_description,
    image: data.header_image,
    currentPlayers: playerCount,
    price: data.price_overview?.final_formatted,
    releaseDate: data.release_date?.date,
    developer: data.developers?.[0],
    publisher: data.publishers?.[0],
    genres: data.genres?.map(g => g.description),
    storeUrl: `https://store.steampowered.com/app/${appId}`,
    reviews: reviews,
  };

  await setCache(cacheKey, result, CACHE_TIMES.gameDetails);
  return jsonResponse(result);
}

/**
 * プレイヤー数
 */
async function handlePlayerCount(url, path) {
  const appId = path.split('/')[2];

  const cacheKey = `player-count:${appId}`;
  const cached = await getCache(cacheKey);
  if (cached) {
    return jsonResponse(cached, 200, true);
  }

  const response = await fetch(
    `https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${appId}`
  );
  const data = await response.json();

  const result = {
    playerCount: data.response.player_count,
  };

  await setCache(cacheKey, result, CACHE_TIMES.playerCount);
  return jsonResponse(result);
}

/**
 * レビュー
 */
async function handleReviews(url, path) {
  const appId = path.split('/')[2];
  const reviewType = url.searchParams.get('reviewType') || 'all';
  const numPerPage = url.searchParams.get('numPerPage') || '10';
  const language = url.searchParams.get('language') || 'all';

  const cacheKey = `reviews:${appId}:${reviewType}:${numPerPage}:${language}`;
  const cached = await getCache(cacheKey);
  if (cached) {
    return jsonResponse(cached, 200, true);
  }

  const params = new URLSearchParams({
    json: '1',
    num_per_page: numPerPage,
    filter: 'recent',
    language: language,
    purchase_type: 'all',
  });

  if (reviewType !== 'all') {
    params.append('review_type', reviewType);
  }

  const response = await fetch(
    `https://store.steampowered.com/appreviews/${appId}?${params.toString()}`
  );
  const data = await response.json();

  const result = {
    success: data.success,
    reviews: data.reviews || [],
    cursor: data.cursor,
  };

  await setCache(cacheKey, result, CACHE_TIMES.reviews);
  return jsonResponse(result);
}

/**
 * キャッシュから取得
 */
async function getCache(key) {
  const cache = caches.default;
  const cacheUrl = `https://cache.internal/${key}`;
  const response = await cache.match(cacheUrl);

  if (response) {
    return await response.json();
  }

  return null;
}

/**
 * キャッシュに保存
 */
async function setCache(key, data, ttl) {
  const cache = caches.default;
  const cacheUrl = `https://cache.internal/${key}`;

  const response = new Response(JSON.stringify(data), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': `public, max-age=${ttl}`,
    },
  });

  await cache.put(cacheUrl, response);
}

/**
 * JSONレスポンスを返す
 */
function jsonResponse(data, status = 200, fromCache = false) {
  const headers = {
    'Content-Type': 'application/json',
    ...CORS_HEADERS,
  };

  if (fromCache) {
    headers['X-Cache'] = 'HIT';
  } else {
    headers['X-Cache'] = 'MISS';
  }

  return new Response(JSON.stringify(data), {
    status,
    headers,
  });
}

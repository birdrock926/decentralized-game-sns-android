# Cloudflare Workers - Steam API Proxy

Web版のSteam APIリクエストをキャッシュ付きでプロキシします。

## デプロイ手順

### 1. Cloudflare Workersにデプロイ

1. [Cloudflare Dashboard](https://dash.cloudflare.com/)にログイン
2. 「Workers & Pages」を選択
3. 「Create application」→「Create Worker」をクリック
4. Worker名を入力（例: `steam-proxy`）
5. エディタで `steam-proxy.js` の内容をコピー＆ペースト
6. 「Save and Deploy」をクリック

### 2. Worker URLを取得

デプロイ後、以下のようなURLが発行されます：
```
https://steam-proxy.your-account.workers.dev
```

### 3. 環境変数を設定

プロジェクトの `.env` ファイルに以下を追加：

```env
# Cloudflare Workers URL（Web版で使用）
NEXT_PUBLIC_STEAM_PROXY_URL=https://steam-proxy.your-account.workers.dev
```

### 4. 動作確認

ブラウザで以下のURLにアクセスして動作確認：

```
https://steam-proxy.your-account.workers.dev/search?query=Counter-Strike
```

正常に動作していれば、ゲーム検索結果のJSONが返ってきます。

## エンドポイント

### ゲーム検索
```
GET /search?query={検索語}&limit={件数}&language={言語}
```

### ゲーム詳細
```
GET /game-details/{appId}?language={言語}
```

### プレイヤー数
```
GET /player-count/{appId}
```

### レビュー
```
GET /reviews/{appId}?reviewType={all|positive|negative}&numPerPage={件数}&language={言語}
```

## キャッシュ時間

- **ゲーム検索**: 30分
- **ゲーム詳細**: 30分
- **プレイヤー数**: 5分（頻繁に変わるため短め）
- **レビュー**: 1時間

## コスト

Cloudflare Workersの無料枠：
- **100,000リクエスト/日**まで無料
- それ以上は$0.50 / 100万リクエスト

月間50万アクセスの場合、Steam APIリクエストは約150万回/月ですが、
キャッシュにより90%以上削減されるため、**ほぼ無料枠内**で運用可能です。

## トラブルシューティング

### CORSエラーが出る

Worker側のCORS設定が正しいか確認してください。
`CORS_HEADERS`に`Access-Control-Allow-Origin: *`が含まれているか確認。

### キャッシュが効かない

Cloudflare Workersのダッシュボードで「Cache API」が有効になっているか確認。

### レート制限エラー

Steam APIのレート制限に達した可能性があります。
キャッシュ時間を長く設定するか、アクセスが集中している場合は数分待ってから再試行してください。

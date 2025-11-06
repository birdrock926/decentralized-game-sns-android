# エラー監視とログ設定

アプリケーションのエラー監視とログ管理のセットアップガイド。

## 概要

このアプリケーションは構造化ロギングシステムを実装しており、外部エラー監視サービス（Sentry等）との統合が容易です。

## ロギングシステム

### 基本的な使い方

```typescript
import { logger } from '@/lib/logger';

// 情報ログ
logger.info('ユーザーがログインしました', { userId: '123' });

// 警告ログ
logger.warn('レート制限に近づいています', { remaining: 2 });

// エラーログ
logger.error('データベース接続エラー', error, {
  endpoint: '/api/users',
  userId: '123',
});

// デバッグログ（開発環境のみ）
logger.debug('クエリ実行', { query: 'SELECT * FROM users' });
```

### スコープ付きロガー

同じコンテキストで複数のログを記録する場合：

```typescript
const scopedLogger = logger.scope({ userId: '123', endpoint: '/api/posts' });

scopedLogger.info('投稿作成開始');
scopedLogger.info('画像処理中');
scopedLogger.info('投稿作成完了');
```

### パフォーマンス測定

```typescript
import { measure } from '@/lib/logger';

const result = await measure('データベースクエリ', async () => {
  return await prisma.user.findMany();
}, { query: 'findMany users' });
```

### API ルートでの使用

```typescript
import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const start = Date.now();

  try {
    logger.apiRequest('POST', '/api/posts');

    // ビジネスロジック
    const result = await createPost(data);

    const duration = Date.now() - start;
    logger.apiResponse('POST', '/api/posts', 200, duration);

    return NextResponse.json(result);
  } catch (error) {
    const duration = Date.now() - start;
    logger.error('投稿作成失敗', error, {
      endpoint: '/api/posts',
      method: 'POST',
      statusCode: 500,
    });

    logger.apiResponse('POST', '/api/posts', 500, duration);

    return NextResponse.json(
      { error: '投稿の作成に失敗しました' },
      { status: 500 }
    );
  }
}
```

## Sentry統合（推奨）

### 1. インストール

```bash
npm install @sentry/nextjs
```

### 2. 初期化

Sentryの初期化スクリプトを実行：

```bash
npx @sentry/wizard -i nextjs
```

### 3. 環境変数設定

`.env.local` に追加：

```bash
SENTRY_DSN="your-sentry-dsn"
SENTRY_ORG="your-org"
SENTRY_PROJECT="your-project"
SENTRY_AUTH_TOKEN="your-auth-token"
```

### 4. Logger統合

`lib/logger.ts` の `sendToErrorMonitoring` メソッドを更新：

```typescript
import * as Sentry from '@sentry/nextjs';

private sendToErrorMonitoring(
  message: string,
  error?: Error | unknown,
  context?: ErrorContext
): void {
  Sentry.captureException(error || new Error(message), {
    tags: {
      endpoint: context?.endpoint,
      method: context?.method,
      statusCode: context?.statusCode,
    },
    extra: context,
    level: 'error',
  });
}
```

### 5. パフォーマンスモニタリング

`next.config.js` を更新（Sentry Wizardが自動的に設定）：

```javascript
const { withSentryConfig } = require('@sentry/nextjs');

module.exports = withSentryConfig(
  nextConfig,
  {
    silent: true,
    org: "your-org",
    project: "your-project",
  },
  {
    widenClientFileUpload: true,
    transpileClientSDK: true,
    tunnelRoute: "/monitoring",
    hideSourceMaps: true,
    disableLogger: true,
  }
);
```

## ログレベル

| レベル | 用途 | 環境 |
|--------|------|------|
| `debug` | 開発時のデバッグ情報 | 開発環境のみ |
| `info` | 通常の情報ログ | 全環境 |
| `warn` | 警告（エラーではないが注意が必要） | 全環境 |
| `error` | エラー情報 | 全環境 + 外部監視 |

## ベストプラクティス

### 1. 適切なログレベルの選択

```typescript
// ❌ 悪い例
logger.error('ユーザーがログインしました');

// ✅ 良い例
logger.info('ユーザーがログインしました', { userId: user.id });
```

### 2. コンテキストの追加

```typescript
// ❌ 悪い例
logger.error('エラーが発生しました');

// ✅ 良い例
logger.error('データベースクエリエラー', error, {
  query: 'findUnique',
  table: 'users',
  userId: userId,
});
```

### 3. 機密情報の除外

```typescript
// ❌ 悪い例
logger.info('ログイン成功', {
  email: user.email,
  password: password  // パスワードは絶対にログに含めない
});

// ✅ 良い例
logger.info('ログイン成功', {
  userId: user.id,
  email: user.email.substring(0, 3) + '***'  // メールアドレスも部分的にマスク
});
```

### 4. エラースタックトレースの保持

```typescript
// ❌ 悪い例
logger.error('エラー: ' + error.message);

// ✅ 良い例
logger.error('データ取得エラー', error, { endpoint: '/api/users' });
```

## モニタリング指標

### 重要な指標

1. **エラー率**: 全リクエストに対するエラーの割合
2. **レスポンスタイム**: API応答時間の平均・p95・p99
3. **レート制限到達**: レート制限に達したリクエスト数
4. **データベースクエリ時間**: 遅いクエリの検出

### アラート設定（Sentry推奨）

- エラー率が5%を超えた場合
- p95レスポンスタイムが3秒を超えた場合
- 特定のエラーが1時間に10回以上発生した場合
- データベースクエリが5秒以上かかった場合

## トラブルシューティング

### ログが表示されない

1. `NODE_ENV` 環境変数を確認
2. コンソールのフィルタリング設定を確認

### Sentryにエラーが送信されない

1. `SENTRY_DSN` が正しく設定されているか確認
2. ネットワーク接続を確認
3. Sentryプロジェクトの設定を確認

### パフォーマンスが悪い

1. 開発環境では `logger.debug()` が多く呼ばれている可能性
2. 本番環境では `NODE_ENV=production` を設定

## その他の監視サービス

### LogRocket

フロントエンドのセッションリプレイ：

```bash
npm install logrocket
```

### Datadog

包括的な監視とAPM：

```bash
npm install dd-trace
```

### New Relic

APMとインフラストラクチャ監視：

```bash
npm install newrelic
```

## 次のステップ

1. Sentryアカウントを作成
2. プロジェクトを設定
3. `lib/logger.ts` を更新してSentryと統合
4. アラートルールを設定
5. ダッシュボードをカスタマイズ

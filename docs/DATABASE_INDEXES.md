# データベースインデックス最適化

パフォーマンス向上のために追加されたデータベースインデックスの一覧と説明。

## 追加されたインデックス

### 1. User モデル

#### `@@index([isPremium, premiumUntil])`
**目的**: プレミアム有効期限チェックCronジョブの最適化

**クエリ例**:
```typescript
const expiredUsers = await prisma.user.findMany({
  where: {
    isPremium: true,
    premiumUntil: { lt: new Date() }
  }
});
```

**パフォーマンス改善**: 複合インデックスにより、期限切れのプレミアムユーザーの検索が高速化されます。

---

### 2. Session モデル

#### `@@index([expires])`
**目的**: セッションクリーンアップの最適化

**クエリ例**:
```typescript
// 期限切れセッションの削除
await prisma.session.deleteMany({
  where: {
    expires: { lt: new Date() }
  }
});
```

**パフォーマンス改善**: 期限切れセッションの一括削除が高速化されます。

---

### 3. Post モデル

#### `@@index([gameId, createdAt])`
**目的**: ゲーム別レビューの日付順ソートの最適化

**クエリ例**:
```typescript
const reviews = await prisma.post.findMany({
  where: { gameId: '12345' },
  orderBy: { createdAt: 'desc' }
});
```

#### `@@index([platform, gameId, createdAt])`
**目的**: プラットフォーム別ゲームクエリの最適化

**クエリ例**:
```typescript
const steamReviews = await prisma.post.findMany({
  where: {
    platform: 'steam',
    gameId: '12345'
  },
  orderBy: { createdAt: 'desc' }
});
```

#### `@@index([isDeleted, createdAt])`
**目的**: アクティブな投稿のフィルタリング最適化

**クエリ例**:
```typescript
const activePosts = await prisma.post.findMany({
  where: { isDeleted: false },
  orderBy: { createdAt: 'desc' }
});
```

**パフォーマンス改善**: ゲーム詳細ページとフィード表示の読み込みが大幅に高速化されます。

---

### 4. Notification モデル

#### `@@index([userId, isRead, createdAt])`
**目的**: 未読通知の取得を最適化

**クエリ例**:
```typescript
const unreadNotifications = await prisma.notification.findMany({
  where: {
    userId: 'user123',
    isRead: false
  },
  orderBy: { createdAt: 'desc' }
});
```

**パフォーマンス改善**: 通知リストの読み込みが高速化され、ユーザーエクスペリエンスが向上します。

---

### 5. GameCache モデル

#### `@@index([platform, postsCount])`
**目的**: プラットフォーム別の人気ゲーム取得の最適化

**クエリ例**:
```typescript
const popularSteamGames = await prisma.gameCache.findMany({
  where: { platform: 'steam' },
  orderBy: { postsCount: 'desc' },
  take: 20
});
```

**パフォーマンス改善**: トレンドページと人気ゲーム一覧の表示が高速化されます。

---

### 6. PriceHistory モデル

#### `@@index([gameId, platform, recordedAt])`
**目的**: プラットフォーム別価格履歴の取得を最適化

**クエリ例**:
```typescript
const priceHistory = await prisma.priceHistory.findMany({
  where: {
    gameId: '12345',
    platform: 'steam'
  },
  orderBy: { recordedAt: 'asc' }
});
```

**パフォーマンス改善**: 価格履歴グラフの表示が高速化されます。

---

### 7. Wishlist モデル

#### `@@index([notifyOnSale, lastNotified])`
**目的**: 価格アラートCronジョブの最適化

**クエリ例**:
```typescript
const usersToNotify = await prisma.wishlist.findMany({
  where: {
    notifyOnSale: true,
    lastNotified: {
      lt: new Date(Date.now() - 24 * 60 * 60 * 1000) // 24時間以上前
    }
  }
});
```

**パフォーマンス改善**: 価格アラート通知の処理が効率化されます。

---

## マイグレーションの適用方法

### 開発環境

```bash
# インタラクティブにマイグレーションを作成
npx prisma migrate dev --name add_performance_indexes

# データベースに適用
# (上記コマンドで自動的に適用されます)
```

### 本番環境

```bash
# マイグレーションのみを適用（データベース変更なし）
npx prisma migrate deploy
```

### データベースの再構築が必要な場合

```bash
# データベースをリセット（開発環境のみ！）
npx prisma migrate reset

# すべてのマイグレーションを再適用
npx prisma migrate deploy
```

## パフォーマンス測定

### インデックスの効果を確認

SQLiteの場合:
```sql
EXPLAIN QUERY PLAN
SELECT * FROM Post
WHERE gameId = '12345'
ORDER BY createdAt DESC;
```

`SEARCH TABLE Post USING INDEX Post_gameId_createdAt_idx`のような出力が表示されれば、インデックスが使用されています。

### クエリパフォーマンスの測定

```typescript
import { measure } from '@/lib/logger';

const posts = await measure('Fetch game reviews', async () => {
  return await prisma.post.findMany({
    where: { gameId: '12345' },
    orderBy: { createdAt: 'desc' }
  });
});
```

## インデックスのメンテナンス

### インデックスの肥大化を防ぐ

1. **定期的なVACUUM** (SQLiteの場合):
```sql
VACUUM;
ANALYZE;
```

2. **不要なインデックスの削除**:
使用されていないインデックスは削除して、書き込みパフォーマンスを向上させます。

### インデックスのモニタリング

```typescript
// インデックスの使用状況を確認
const result = await prisma.$queryRaw`
  SELECT * FROM sqlite_stat1;
`;
```

## ベストプラクティス

### 1. 複合インデックスの順序

```prisma
// ✅ 良い例: 選択性の高いカラムを先に
@@index([gameId, createdAt])

// ❌ 悪い例: 選択性の低いカラムを先に
@@index([createdAt, gameId])
```

### 2. 過度なインデックスは避ける

インデックスが多すぎると:
- 書き込み（INSERT/UPDATE/DELETE）が遅くなる
- ディスク容量が増加する
- メンテナンスコストが上がる

### 3. カバリングインデックス

頻繁に使用されるクエリに必要な全てのカラムを含めることで、テーブルアクセスを回避:

```prisma
// クエリ: SELECT userId, isRead, createdAt FROM Notification WHERE userId = ? AND isRead = false
@@index([userId, isRead, createdAt]) // すべての必要なカラムが含まれている
```

## トラブルシューティング

### マイグレーションエラー

**エラー**: `The migration failed`
**解決策**:
1. マイグレーションログを確認
2. データベース接続を確認
3. 既存のデータとの互換性を確認

### インデックスが使用されない

**原因**:
1. テーブルサイズが小さすぎる（フルスキャンの方が速い）
2. WHERE句の条件が複合インデックスの順序と合わない
3. 統計情報が古い

**解決策**:
```sql
-- 統計情報の更新（SQLite）
ANALYZE;
```

## 次のステップ

1. マイグレーションを適用
2. パフォーマンステストを実行
3. 本番環境にデプロイ
4. モニタリングツールで効果を測定
5. 必要に応じてさらなる最適化を検討

# GameStats 運営ガイド 🛠️

このガイドでは、GameStatsアプリケーションを継続的に運営・保守するための手順とベストプラクティスを説明します。

## 📋 目次

1. [日常的な運営業務](#1-日常的な運営業務)
2. [管理パネルの使い方](#2-管理パネルの使い方)
3. [コンテンツモデレーション](#3-コンテンツモデレーション)
4. [ユーザー管理](#4-ユーザー管理)
5. [データベース管理](#5-データベース管理)
6. [監視とログ](#6-監視とログ)
7. [バックアップと復旧](#7-バックアップと復旧)
8. [パフォーマンス最適化](#8-パフォーマンス最適化)
9. [セキュリティ管理](#9-セキュリティ管理)
10. [スケーリング](#10-スケーリング)
11. [トラブルシューティング](#11-トラブルシューティング)

---

## 1. 日常的な運営業務

### 1.1 毎日のチェックリスト

#### 朝 (10分)
- [ ] アプリケーションが正常に動作しているか確認
- [ ] 未処理の通報をチェック
- [ ] エラーログを確認

#### 昼 (5分)
- [ ] 新規投稿をざっと確認
- [ ] ユーザーからの問い合わせに返信

#### 夜 (10分)
- [ ] 1日の統計を確認 (新規ユーザー数、投稿数)
- [ ] 未処理の通報を再チェック
- [ ] サーバーの状態を確認

### 1.2 週次業務

#### 毎週月曜日 (30分)
- [ ] 前週の統計レポートを作成
- [ ] トレンドゲームの分析
- [ ] ユーザーフィードバックのまとめ
- [ ] データベースのバックアップ確認

#### 毎週金曜日 (20分)
- [ ] 来週のメンテナンス計画
- [ ] システムアップデートの確認
- [ ] ディスク容量のチェック

### 1.3 月次業務

#### 毎月1日 (1時間)
- [ ] 前月の統計レポート作成
- [ ] ユーザー増加率の分析
- [ ] サーバーコストの確認
- [ ] セキュリティ監査
- [ ] 依存関係のアップデート検討

---

## 2. 管理パネルの使い方

### 2.1 管理パネルへのアクセス

**URL:** `https://yourdomain.com/admin`

**アクセス権限:**
- 管理者ロールが必要
- BANされていないユーザー

### 2.2 ダッシュボード

ダッシュボードでは以下の統計が確認できます:

```
┌─────────────────────────┐
│  総ユーザー数: 1,234    │
│  総投稿数: 5,678        │
│  未処理通報: 3          │
└─────────────────────────┘
```

**重要な指標:**

| 指標 | 健全な状態 | 要注意 | 緊急対応 |
|------|-----------|--------|---------|
| 未処理通報 | 0-5件 | 6-20件 | 21件以上 |
| BANユーザー率 | 0-1% | 1-3% | 3%以上 |
| サーバーレスポンス | <500ms | 500ms-2s | 2s以上 |

### 2.3 通報管理

**手順:**

1. 管理パネル → 「通報管理」
2. 未処理通報 (PENDING) を確認
3. 各通報の内容を確認:
   - 投稿内容
   - 通報理由
   - 通報者情報

4. 適切な処理を選択:
   - **承認 (RESOLVED)**: 投稿を削除
   - **却下 (DISMISSED)**: 通報を却下

**判断基準:**

| 通報理由 | 承認すべき例 | 却下すべき例 |
|---------|------------|------------|
| スパム | 宣伝目的の投稿 | 正当なゲーム紹介 |
| 不適切 | 暴力的・性的コンテンツ | 主観的な不快感 |
| ハラスメント | 個人攻撃、誹謗中傷 | 正当な批判 |

**通報処理の流れ:**

```
通報受信
   ↓
内容確認
   ↓
┌─────────────┐
│判断が難しい？│
└─────┬───────┘
      │ YES → 複数の管理者で協議
      │ NO  ↓
      └→ 処理実行
         ↓
   ┌────┴────┐
   │承認     │却下│
   ↓         ↓
投稿削除   通報却下
   ↓         ↓
ユーザーに  通報者に
通知        通知 (任意)
```

### 2.4 ユーザー管理

**ユーザー検索:**

1. 管理パネル → 「ユーザー管理」
2. 検索バーに名前またはメールアドレスを入力
3. ユーザー一覧が表示される

**ユーザーのBAN:**

**BANすべきユーザー:**
- スパム投稿を繰り返す
- ハラスメント行為
- 利用規約違反

**手順:**
1. ユーザーを検索
2. 「BANする」ボタンをクリック
3. 確認ダイアログで「はい」

**BAN解除:**
1. ユーザーを検索
2. 「BAN解除」ボタンをクリック

**注意:** BANされたユーザーは:
- ログインできなくなります
- 投稿・いいね・コメントができなくなります
- 既存の投稿は削除されません (手動で削除が必要)

### 2.5 通知配信

**全ユーザーへの通知送信:**

1. 管理パネル → 「通知管理」
2. 通知内容を入力:
   - タイトル
   - メッセージ
   - リンク (オプション)
3. 「送信」をクリック

**用途例:**
- メンテナンス通知
- 新機能のお知らせ
- イベント告知
- 緊急のお知らせ

**頻度の目安:**
- 週1回以内
- 緊急時を除き、ピーク時間を避ける

---

## 3. コンテンツモデレーション

### 3.1 コンテンツポリシー

#### 禁止コンテンツ

❌ **絶対に削除:**
- 違法コンテンツ
- 児童ポルノ
- 暴力的・残虐な内容
- ヘイトスピーチ
- 個人情報の晒し
- マルウェア・フィッシングリンク

⚠️ **状況に応じて削除:**
- 過度な宣伝・スパム
- 無関係なコンテンツ
- 誤情報・デマ
- 著作権侵害

✅ **許可:**
- ゲームのレビュー・感想
- 建設的な批判
- 攻略情報
- ファンアート (著作権に配慮)

### 3.2 自動モデレーション (将来の実装)

現在は手動モデレーションですが、将来的には以下を実装予定:

- NGワードフィルター
- スパム検出AI
- 画像認識 (不適切コンテンツ)
- レート制限 (短時間に大量投稿)

### 3.3 投稿削除の手順

**方法1: 通報から削除**
1. 通報管理で承認

**方法2: 直接削除**
1. 投稿ページを開く
2. 投稿の右上メニュー → 「削除」
3. 確認ダイアログで「はい」

**削除後:**
- 投稿は `isDeleted = true` になります (ソフトデリート)
- ユーザーには表示されなくなります
- データベースには残ります (証拠保全)

### 3.4 エスカレーション

以下の場合は、法的措置を検討:

- 犯罪予告
- 脅迫
- ストーキング
- 児童ポルノ

**対応:**
1. スクリーンショットで証拠保全
2. 該当投稿を削除
3. ユーザーをBAN
4. 警察に通報 (必要に応じて)

---

## 4. ユーザー管理

### 4.1 ユーザーロール

| ロール | 権限 |
|--------|------|
| USER | 投稿、いいね、コメント、通報 |
| ADMIN | USER権限 + 投稿削除、ユーザーBAN、通報処理、通知配信 |

### 4.2 管理者の追加

**方法1: データベースから直接**

```bash
# Prisma Studioを開く
npx prisma studio

# Userテーブルで該当ユーザーを検索
# roleを "USER" → "ADMIN" に変更
```

**方法2: .envで指定**

```env
ADMIN_EMAILS="admin@example.com,moderator@example.com"
```

初回ログイン時に自動的にADMINロールが付与されます。

### 4.3 問題ユーザーへの対応

**段階的な対応:**

| レベル | 対応 | 期間 |
|--------|------|------|
| 1 | 警告 (通知で連絡) | - |
| 2 | 投稿削除 | - |
| 3 | 一時BAN | 1週間 |
| 4 | 永久BAN | 無期限 |

### 4.4 アカウント削除リクエスト

ユーザーが「設定」→「アカウント削除」を実行すると:

1. 全ての投稿が削除される
2. いいね、通報、フォローが削除される
3. 通知が削除される
4. Userレコードが削除される

**データ保持:**
- 削除されたユーザーのデータは復元できません
- 他のユーザーの投稿へのいいね履歴も削除されます

**GDPR対応:**
- ユーザーの削除リクエストには30日以内に対応
- 削除完了を通知

---

## 5. データベース管理

### 5.1 データベースの確認

**Prisma Studioで確認:**

```bash
npx prisma studio
```

ブラウザで http://localhost:5555 にアクセス

**主要テーブル:**
- User: ユーザー情報
- Post: 投稿
- Like: いいね
- Report: 通報
- Notification: 通知
- GameCache: ゲーム情報キャッシュ

### 5.2 データベースのバックアップ

#### SQLiteの場合 (開発環境)

```bash
# バックアップ作成
cp prisma/dev.db prisma/backup/dev.db.$(date +%Y%m%d)

# 復元
cp prisma/backup/dev.db.20250101 prisma/dev.db
```

**自動バックアップスクリプト:**

```bash
#!/bin/bash
# backup.sh

BACKUP_DIR="prisma/backup"
mkdir -p $BACKUP_DIR

# 7日以上前のバックアップを削除
find $BACKUP_DIR -name "*.db" -mtime +7 -delete

# バックアップ作成
cp prisma/dev.db $BACKUP_DIR/dev.db.$(date +%Y%m%d_%H%M%S)

echo "Backup completed"
```

**Cronで自動実行:**

```bash
# 毎日午前3時にバックアップ
0 3 * * * /path/to/backup.sh
```

#### PostgreSQLの場合 (本番環境)

```bash
# バックアップ作成
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# 圧縮
gzip backup_$(date +%Y%m%d).sql

# 復元
psql $DATABASE_URL < backup_20250101.sql
```

### 5.3 データベースのメンテナンス

#### キャッシュのクリーンアップ

古いGameCacheを削除:

```bash
npx prisma studio
# GameCacheテーブルで expiresAt < 現在時刻 のレコードを削除
```

**または、APIエンドポイントを作成:**

```typescript
// app/api/admin/cleanup/route.ts
export async function POST() {
  const deleted = await prisma.gameCache.deleteMany({
    where: {
      expiresAt: { lt: new Date() }
    }
  });

  return Response.json({ deleted: deleted.count });
}
```

#### 削除済み投稿の完全削除

```bash
# 30日以上前に削除された投稿を完全削除
npx prisma studio
# Postテーブルで isDeleted = true かつ updatedAt < 30日前 を削除
```

### 5.4 データベースマイグレーション

スキーマ変更時:

```bash
# マイグレーション作成
npx prisma migrate dev --name add_new_field

# 本番環境に適用
npx prisma migrate deploy
```

---

## 6. 監視とログ

### 6.1 アプリケーションログ

**ログの確認:**

```bash
# 開発環境
npm run dev
# コンソールにログが出力される

# 本番環境 (pm2使用時)
pm2 logs gamestats

# Vercel
vercel logs
```

**重要なログ:**
- エラーログ (500エラー)
- 認証失敗
- API レート制限超過
- データベース接続エラー

### 6.2 エラー監視

**推奨ツール:**
- [Sentry](https://sentry.io/) - エラートラッキング
- [LogRocket](https://logrocket.com/) - セッション録画
- [Datadog](https://www.datadoghq.com/) - 包括的な監視

**Sentryのセットアップ:**

```bash
npm install @sentry/nextjs
```

```typescript
// sentry.client.config.ts
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 1.0,
});
```

### 6.3 パフォーマンス監視

**重要な指標:**

| 指標 | 目標 | 警告 | 重大 |
|------|------|------|------|
| 応答時間 | <500ms | 500ms-2s | >2s |
| エラー率 | <0.1% | 0.1-1% | >1% |
| データベースクエリ | <100ms | 100-500ms | >500ms |
| メモリ使用量 | <512MB | 512MB-1GB | >1GB |

**監視コマンド:**

```bash
# メモリ使用量
free -h

# CPU使用率
top

# ディスク使用量
df -h

# プロセス確認
ps aux | grep node
```

### 6.4 アラート設定

**アラートを設定すべき事象:**
- サーバーダウン
- エラー率 > 1%
- 応答時間 > 2秒
- ディスク使用量 > 80%
- 未処理通報 > 20件

**通知先:**
- メール
- Slack
- SMS (緊急時)

---

## 7. バックアップと復旧

### 7.1 バックアップ戦略

**3-2-1ルール:**
- 3つのコピー
- 2つの異なるメディア
- 1つはオフサイト

**バックアップ対象:**
- データベース (毎日)
- 環境変数 (変更時)
- アップロードファイル (あれば)

### 7.2 復旧手順

#### データベース復旧

**SQLite:**

```bash
# 1. アプリを停止
# 2. バックアップから復元
cp prisma/backup/dev.db.20250101 prisma/dev.db
# 3. アプリを起動
npm run dev
```

**PostgreSQL:**

```bash
# 1. データベースをドロップ (注意!)
dropdb gamestats

# 2. データベースを再作成
createdb gamestats

# 3. バックアップから復元
psql gamestats < backup_20250101.sql

# 4. アプリを起動
```

### 7.3 災害復旧計画 (DR)

**RTO (目標復旧時間):** 4時間
**RPO (目標復旧時点):** 24時間

**手順:**
1. バックアップサーバーを起動
2. 最新のデータベースバックアップを復元
3. 環境変数を設定
4. アプリケーションをデプロイ
5. DNSを切り替え
6. 動作確認

---

## 8. パフォーマンス最適化

### 8.1 データベース最適化

#### インデックスの確認

```prisma
// schema.prismaで確認
@@index([userId])
@@index([createdAt])
```

#### スロークエリの特定

```bash
# PostgreSQLの場合
# postgresql.confで設定:
log_min_duration_statement = 1000  # 1秒以上かかるクエリをログ

# ログを確認
tail -f /var/log/postgresql/postgresql.log
```

#### N+1問題の解決

```typescript
// 悪い例 (N+1問題)
const posts = await prisma.post.findMany();
for (const post of posts) {
  const user = await prisma.user.findUnique({ where: { id: post.userId } });
}

// 良い例 (includeで一括取得)
const posts = await prisma.post.findMany({
  include: { user: true }
});
```

### 8.2 キャッシング戦略

#### Redisの導入 (推奨)

```bash
# Redisインストール
brew install redis  # Mac
sudo apt install redis  # Ubuntu

# 起動
redis-server
```

```typescript
// lib/redis.ts
import Redis from 'ioredis';

export const redis = new Redis(process.env.REDIS_URL);

// 使用例
export async function getCachedGame(gameId: string) {
  const cached = await redis.get(`game:${gameId}`);
  if (cached) return JSON.parse(cached);

  const game = await fetchGameFromAPI(gameId);
  await redis.set(`game:${gameId}`, JSON.stringify(game), 'EX', 300);
  return game;
}
```

### 8.3 画像最適化

**Next.js Imageの活用:**

```tsx
import Image from 'next/image';

<Image
  src={game.imageUrl}
  alt={game.name}
  width={460}
  height={215}
  quality={75}
  loading="lazy"
/>
```

**CDNの活用:**
- Vercel は自動的にCDNを使用
- 独自ドメインの場合、CloudflareやAWSCloudFrontを検討

### 8.4 フロントエンド最適化

#### コード分割

```tsx
// 動的インポート
const HeavyComponent = dynamic(() => import('@/components/HeavyComponent'), {
  loading: () => <Loading />
});
```

#### React Queryのキャッシュ設定

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5分
      cacheTime: 10 * 60 * 1000, // 10分
    },
  },
});
```

---

## 9. セキュリティ管理

### 9.1 定期的なセキュリティチェック

#### 依存関係の脆弱性チェック

```bash
# 脆弱性スキャン
npm audit

# 修正可能な脆弱性を自動修正
npm audit fix

# 重大な脆弱性を強制修正 (注意!)
npm audit fix --force
```

#### 環境変数の管理

**絶対にGitにコミットしない:**
- `.env`
- `.env.local`
- APIキー
- パスワード

**`.gitignore` で確認:**
```
.env
.env.local
.env.production
```

### 9.2 アクセス制御

#### 管理者APIの保護

```typescript
// lib/auth.ts
export async function requireAdmin(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session) {
    throw new Error('Unauthorized');
  }

  if (session.user.role !== 'ADMIN') {
    throw new Error('Forbidden');
  }

  if (session.user.isBanned) {
    throw new Error('Account banned');
  }

  return session;
}
```

### 9.3 レート制限

**推奨設定:**

| エンドポイント | 制限 |
|---------------|------|
| ログイン | 5回/分 |
| 投稿作成 | 10回/時間 |
| いいね | 100回/時間 |
| API全般 | 100回/分 |

**実装例 (next-rate-limit):**

```bash
npm install next-rate-limit
```

```typescript
// lib/rate-limit.ts
import rateLimit from 'next-rate-limit';

export const limiter = rateLimit({
  interval: 60 * 1000, // 1分
  uniqueTokenPerInterval: 500,
});

// API Routeで使用
export async function POST(req: Request) {
  try {
    await limiter.check(10, 'CREATE_POST'); // 10回/分
  } catch {
    return Response.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }

  // 処理続行
}
```

### 9.4 HTTPS化

**本番環境では必須:**
- Vercel: 自動的にHTTPS
- 独自サーバー: Let's Encryptを使用

```bash
# Certbot (Let's Encrypt)
sudo apt install certbot
sudo certbot certonly --standalone -d yourdomain.com
```

---

## 10. スケーリング

### 10.1 垂直スケーリング (Scale Up)

**サーバースペックの増強:**

| ユーザー数 | CPU | メモリ | ストレージ |
|-----------|-----|--------|-----------|
| ~1,000 | 2コア | 2GB | 20GB |
| 1,000~10,000 | 4コア | 4GB | 50GB |
| 10,000~50,000 | 8コア | 8GB | 100GB |
| 50,000+ | 16コア+ | 16GB+ | 200GB+ |

### 10.2 水平スケーリング (Scale Out)

**ロードバランサーの導入:**

```
       ┌──────────────┐
       │Load Balancer │
       └──────┬───────┘
              │
    ┌─────────┼─────────┐
    ↓         ↓         ↓
┌───────┐ ┌───────┐ ┌───────┐
│App #1 │ │App #2 │ │App #3 │
└───┬───┘ └───┬───┘ └───┬───┘
    └─────────┼─────────┘
              ↓
        ┌──────────┐
        │PostgreSQL│
        └──────────┘
```

### 10.3 データベースのスケーリング

#### リードレプリカ

```
┌──────────────────┐
│  Primary DB      │ ← 書き込み
│  (Write)         │
└────────┬─────────┘
         │ レプリケーション
    ┌────┼────┐
    ↓    ↓    ↓
┌────┐ ┌────┐ ┌────┐
│Rep1│ │Rep2│ │Rep3│ ← 読み取り
└────┘ └────┘ └────┘
```

#### データベースシャーディング

ユーザーIDでシャーディング:
- Shard 1: ユーザーID 0-999,999
- Shard 2: ユーザーID 1,000,000-1,999,999
- ...

### 10.4 CDN活用

**静的アセットをCDNに配信:**
- 画像
- CSS
- JavaScript

**推奨CDN:**
- Cloudflare
- AWS CloudFront
- Vercel (自動)

---

## 11. トラブルシューティング

### 11.1 サーバーダウン

**症状:** アプリにアクセスできない

**確認手順:**
1. サーバーが起動しているか確認
   ```bash
   ps aux | grep node
   ```

2. ポートが使用されているか確認
   ```bash
   netstat -tulpn | grep 3000
   ```

3. ログを確認
   ```bash
   pm2 logs  # pm2使用時
   ```

**復旧:**
```bash
# アプリを再起動
pm2 restart gamestats

# または
npm run dev
```

### 11.2 データベース接続エラー

**症状:** "Can't reach database server"

**確認:**
1. データベースが起動しているか
   ```bash
   systemctl status postgresql  # PostgreSQL
   ```

2. 接続文字列が正しいか
   ```bash
   echo $DATABASE_URL
   ```

**復旧:**
```bash
# データベースを再起動
systemctl restart postgresql

# Prismaクライアントを再生成
npx prisma generate
```

### 11.3 メモリリーク

**症状:** メモリ使用量が増え続ける

**確認:**
```bash
# プロセスのメモリ使用量を監視
top -p $(pgrep node)
```

**対処:**
1. アプリを再起動
2. コードレビュー (イベントリスナーの解除漏れ等)
3. Node.jsのバージョンアップ

### 11.4 スローAPIレスポンス

**症状:** APIが遅い

**診断:**
1. データベースクエリをログ
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }

   generator client {
     provider = "prisma-client-js"
     log      = ["query"]
   }
   ```

2. スロークエリを特定
3. インデックスを追加
4. キャッシングを強化

---

## 📞 緊急連絡先

**システム障害時:**
1. まず、エラーログを確認
2. バックアップから復旧を試みる
3. 必要に応じて専門家に連絡

**セキュリティインシデント:**
1. 該当機能を即座に停止
2. ログを保存
3. ユーザーに通知
4. 原因調査・対策

---

## 📚 追加リソース

- [Next.js本番環境ベストプラクティス](https://nextjs.org/docs/going-to-production)
- [Prisma パフォーマンスガイド](https://www.prisma.io/docs/guides/performance-and-optimization)
- [Vercel 監視ガイド](https://vercel.com/docs/analytics)

---

**最終更新**: 2025-01-01
**バージョン**: 1.0.0

**継続的な改善を心がけましょう！** 🚀

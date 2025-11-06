# データベースセットアップガイド

このドキュメントでは、データベースの設定、リモートアクセス、本番環境への移行方法を説明します。

## 目次

- [現在の設定（SQLite）](#現在の設定sqlite)
- [リモートデータベースへの移行](#リモートデータベースへの移行)
- [データベースの閲覧方法](#データベースの閲覧方法)
- [バックアップとリストア](#バックアップとリストア)

---

## 現在の設定（SQLite）

### 概要

開発環境では、SQLiteをローカルファイルベースのデータベースとして使用しています。

```env
DATABASE_URL="file:./dev.db"
```

### 特徴

- ✅ **軽量**: インストール不要、単一ファイル
- ✅ **高速**: 開発環境で十分なパフォーマンス
- ❌ **制限**: 同時書き込みが制限される
- ❌ **スケーラビリティ**: 大規模アプリケーションには不向き
- ❌ **リモートアクセス**: 直接のリモートアクセスは不可

---

## リモートデータベースへの移行

本番環境や複数人での開発では、リモートデータベースへの移行を推奨します。

### オプション1: PostgreSQL（推奨）

#### 1. データベースプロバイダーの選択

以下のいずれかのサービスを使用できます：

- **Vercel Postgres** (推奨): https://vercel.com/docs/storage/vercel-postgres
- **Supabase**: https://supabase.com/
- **Neon**: https://neon.tech/
- **Railway**: https://railway.app/
- **PlanetScale**: https://planetscale.com/

#### 2. データベースの作成

例: Vercel Postgresの場合

```bash
# Vercel CLIをインストール
npm i -g vercel

# プロジェクトにリンク
vercel link

# Postgres データベースを作成
vercel postgres create
```

#### 3. 接続文字列の取得

作成したデータベースの接続文字列を取得します：

```
postgresql://username:password@host:5432/database?sslmode=require
```

#### 4. 環境変数の更新

`.env`ファイルを更新：

```env
# SQLiteから変更
# DATABASE_URL="file:./dev.db"

# PostgreSQLに変更
DATABASE_URL="postgresql://username:password@host:5432/database?sslmode=require"

# Prisma Accelerate使用時（推奨）
DATABASE_URL="prisma://accelerate.prisma-data.net/?api_key=..."
DIRECT_URL="postgresql://username:password@host:5432/database?sslmode=require"
```

#### 5. Prismaスキーマの更新

`prisma/schema.prisma`のproviderを変更：

```prisma
datasource db {
  provider = "postgresql"  // "sqlite"から変更
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")  // 直接接続用（マイグレーション時）
}
```

#### 6. データベースのマイグレーション

```bash
# マイグレーションファイルを生成
npx prisma migrate dev --name init

# 本番環境へのデプロイ
npx prisma migrate deploy
```

#### 7. Prisma Clientの再生成

```bash
npx prisma generate
```

### オプション2: MySQL

MySQLも使用可能です：

```env
DATABASE_URL="mysql://username:password@host:3306/database"
```

```prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}
```

---

## データベースの閲覧方法

### 方法1: Prisma Studio（推奨）

最も簡単で強力な方法です。

```bash
# Prisma Studioを起動
npx prisma studio
```

ブラウザで `http://localhost:5555` が開きます。

**機能:**
- ✅ すべてのテーブルとレコードを表示
- ✅ データの追加・編集・削除
- ✅ リレーションの表示
- ✅ フィルタリングと検索
- ✅ PostgreSQL、MySQL、SQLiteすべてに対応

### 方法2: SQLiteファイルの直接閲覧（SQLiteのみ）

SQLiteを使用している場合、データベースファイルを直接開けます。

#### SQLite用ツール:

**1. DB Browser for SQLite (推奨)**
- ダウンロード: https://sqlitebrowser.org/
- GUI: ✅ 使いやすい
- プラットフォーム: Windows, Mac, Linux

**2. VSCode拡張機能**
- 拡張機能: "SQLite Viewer" または "SQLite"
- プロジェクト内の `dev.db` を右クリック → "Open Database"

**3. コマンドライン**

```bash
# SQLiteコマンドラインツール
sqlite3 dev.db

# テーブル一覧
.tables

# テーブル内容を表示
SELECT * FROM User;

# 終了
.exit
```

### 方法3: PostgreSQLツール（PostgreSQLのみ）

**pgAdmin**
- ダウンロード: https://www.pgadmin.org/
- 最も人気のあるPostgreSQL GUIツール

**TablePlus**
- ダウンロード: https://tableplus.com/
- モダンで使いやすい（有料だが無料版もある）

**DBeaver**
- ダウンロード: https://dbeaver.io/
- オープンソース、すべてのDBに対応

### 方法4: クラウドプロバイダーのダッシュボード

Vercel Postgres、Supabaseなどを使用している場合、各サービスのダッシュボードからデータベースを閲覧できます。

---

## バックアップとリストア

### SQLiteのバックアップ

```bash
# 単純なコピー
cp dev.db dev.db.backup

# 日付付きバックアップ
cp dev.db "dev.db.backup.$(date +%Y%m%d_%H%M%S)"
```

### SQLiteのリストア

```bash
# バックアップから復元
cp dev.db.backup dev.db
```

### PostgreSQLのバックアップ

```bash
# pg_dumpを使用
pg_dump -h host -U username -d database > backup.sql

# または、Prismaを使用してスキーマをエクスポート
npx prisma db pull
```

### PostgreSQLのリストア

```bash
# psqlを使用
psql -h host -U username -d database < backup.sql

# または、Prismaマイグレーション
npx prisma migrate deploy
```

---

## データの移行（SQLite → PostgreSQL）

### ステップ1: データのエクスポート

```bash
# Prismaを使用してスキーマを確認
npx prisma db pull

# 現在のデータをJSON形式でエクスポート（カスタムスクリプト）
node scripts/export-data.js
```

**`scripts/export-data.js`の例:**

```javascript
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const prisma = new PrismaClient();

async function exportData() {
  const data = {
    users: await prisma.user.findMany(),
    posts: await prisma.post.findMany(),
    // 他のモデルも追加
  };

  fs.writeFileSync('data-export.json', JSON.stringify(data, null, 2));
  console.log('✅ Data exported to data-export.json');
}

exportData();
```

### ステップ2: PostgreSQLのセットアップ

上記の「PostgreSQLへの移行」セクションに従って設定。

### ステップ3: データのインポート

```bash
# カスタムスクリプトでデータをインポート
node scripts/import-data.js
```

**`scripts/import-data.js`の例:**

```javascript
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const prisma = new PrismaClient();

async function importData() {
  const data = JSON.parse(fs.readFileSync('data-export.json', 'utf8'));

  // ユーザーをインポート
  for (const user of data.users) {
    await prisma.user.create({ data: user });
  }

  // 投稿をインポート
  for (const post of data.posts) {
    await prisma.post.create({ data: post });
  }

  console.log('✅ Data imported successfully');
}

importData();
```

---

## トラブルシューティング

### エラー: "Environment variable not found: DATABASE_URL"

**解決策:** `.env`ファイルが存在し、`DATABASE_URL`が設定されているか確認。

```bash
# .envファイルを確認
cat .env | grep DATABASE_URL
```

### エラー: "Can't reach database server"

**解決策:**
1. 接続文字列が正しいか確認
2. ファイアウォール設定を確認
3. データベースサーバーが起動しているか確認
4. IPホワイトリストに自分のIPが追加されているか確認（クラウドDB）

### マイグレーションエラー

**解決策:**
```bash
# マイグレーション履歴をリセット
npx prisma migrate reset

# または、マイグレーションを強制適用
npx prisma migrate deploy --force
```

---

## ベストプラクティス

1. **開発環境**: SQLiteで十分（軽量・高速）
2. **ステージング/本番環境**: PostgreSQLまたはMySQL（スケーラビリティ）
3. **定期バックアップ**: 本番環境では毎日自動バックアップを設定
4. **環境変数**: `.env`ファイルは`.gitignore`に含める
5. **セキュリティ**: 本番環境ではSSL接続を必須にする
6. **モニタリング**: データベースのパフォーマンスを監視

---

## 参考リンク

- [Prisma公式ドキュメント](https://www.prisma.io/docs)
- [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres)
- [Supabase](https://supabase.com/docs)
- [SQLite Browser](https://sqlitebrowser.org/)
- [Prisma Studio](https://www.prisma.io/studio)

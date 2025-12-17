# 管理画面ガイド

GameStats 管理画面の使い方

**URL**: `https://api.gamestats.win/admin`

---

## アクセス方法

### 前提条件

1. **管理者アカウント**: `ADMIN_EMAILS` 環境変数に登録されたメールアドレスでログイン
2. **ロール**: データベースの `User.role` が `ADMIN` であること

### ログイン

1. `https://api.gamestats.win/auth/signin` にアクセス
2. OAuth プロバイダ（Google, Discord, LINE, Steam）でログイン
3. 管理者として認証されていれば `/admin` にアクセス可能

---

## ダッシュボード (`/admin`)

管理画面のトップページ。統計情報を一覧表示。

### 統計カード

| 項目 | 説明 |
|-----|------|
| 未処理通報 | 対応待ちの通報件数 |
| 問い合わせ | 対応待ちの問い合わせ件数 |
| 投稿数 | アクティブな投稿の総数 |
| 削除済み | 削除された投稿の総数 |
| ユーザー | 登録ユーザーの総数 |
| BAN済み | BANされたユーザーの数 |

統計は **30秒ごとに自動更新** されます。

### クイックアクセス

各管理ページへのリンクカード：
- 問い合わせ管理
- 投稿管理
- 通報管理
- ユーザー管理
- 通知管理

---

## 投稿管理 (`/admin/posts`)

全投稿の管理ページ。

### 機能

#### 検索
タイトル、内容、ゲーム名で投稿を検索。

#### フィルタ
- **すべて**: 全投稿を表示
- **アクティブ**: 削除されていない投稿のみ
- **削除済み**: 削除された投稿のみ

#### 投稿情報表示
- タイトル、プラットフォーム
- ゲーム名
- 投稿者（匿名投稿の場合は「匿名」）
- 投稿日時
- いいね数
- 通報件数（あれば赤いバッジで表示）
- ユーザーのBAN状態

#### アクション
- **削除**: 投稿を論理削除（復元可能）
- **復元**: 削除済み投稿を復元

### ページネーション

1ページ20件表示。前後のページに移動可能。

---

## ユーザー管理 (`/admin/users`)

全ユーザーの管理ページ。

### 機能

#### 検索
ユーザー名またはメールアドレスで検索。

#### ユーザー情報表示
- アバター、名前
- メールアドレス
- ロール（USER / ADMIN）
- BAN状態
- 投稿数

#### アクション
- **BAN**: ユーザーをBANしてログイン不可に（理由入力必須）
- **BAN解除**: BANを解除

**注意**: ADMINユーザーはBAN不可。

### BANの効果

- ログイン時にブロックされる
- 既存セッションは無効化されない（次回ログイン時にブロック）
- 投稿やコメントは残る

---

## 通報管理 (`/admin/reports`)

投稿への通報を管理。

### 通報情報表示
- 通報対象の投稿タイトル
- 投稿者名
- 通報者名
- 通報理由（SPAM, HARASSMENT, INAPPROPRIATE, OTHER）
- 詳細説明
- 通報日時
- ステータス（PENDING / RESOLVED / DISMISSED）

### アクション
- **投稿を見る**: 対象投稿を新しいタブで開く
- **投稿を削除**: 対象投稿を削除し、通報をRESOLVEDに
- **却下**: 問題なしと判断し、通報をDISMISSEDに

### ステータス
| ステータス | 説明 |
|-----------|------|
| PENDING | 対応待ち（黄色バッジ） |
| RESOLVED | 対応済み（緑バッジ） |
| DISMISSED | 却下（グレーバッジ） |

---

## 問い合わせ管理 (`/admin/contact`)

ユーザーからの問い合わせを管理。

### 問い合わせ情報表示
- 問い合わせ種別
- 件名
- 送信者情報
- メッセージ内容
- 送信日時
- ステータス

### 問い合わせ種別
| 種別 | 説明 |
|-----|------|
| BUG_REPORT | バグ報告 |
| FEATURE_REQUEST | 機能リクエスト |
| ACCOUNT_ISSUE | アカウント問題 |
| OTHER | その他 |

### アクション
- ステータスを PENDING → IN_PROGRESS → RESOLVED に更新
- 管理者メモを追加（内部用）

---

## 通知管理 (`/admin/notifications`)

全ユーザーへの通知を送信。

### 機能
- 全ユーザーへの一斉通知送信
- 通知タイトルとメッセージを入力
- 送信履歴の確認

### 注意事項
- 一斉送信は慎重に（全ユーザーに通知される）
- テスト送信機能は現在未実装

---

## API エンドポイント

管理画面が使用するAPI一覧。

### 統計API

```
GET /api/admin/stats
```

**レスポンス**:
```json
{
  "pendingReports": 5,
  "totalPosts": 1000,
  "totalUsers": 500,
  "deletedPosts": 50,
  "bannedUsers": 10,
  "pendingContacts": 3
}
```

### 投稿管理API

```
GET /api/admin/posts?q=検索&status=all&page=1&limit=20
```

**クエリパラメータ**:
| パラメータ | 説明 |
|-----------|------|
| q | 検索キーワード |
| status | `all`, `active`, `deleted` |
| page | ページ番号 |
| limit | 取得件数 |

```
DELETE /api/admin/posts/[id]
```
投稿を論理削除。

```
PATCH /api/admin/posts/[id]
Body: { "action": "restore" }
```
投稿を復元。

### ユーザー管理API

```
GET /api/admin/users?q=検索
```

```
POST /api/admin/users/[id]/ban
Body: { "reason": "BAN理由" }
```

```
POST /api/admin/users/[id]/unban
```

### 通報管理API

```
GET /api/admin/reports
```

```
PATCH /api/admin/reports/[id]
Body: { "status": "RESOLVED", "resolution": "対応内容" }
```

### 問い合わせ管理API

```
GET /api/admin/contact
```

```
PATCH /api/admin/contact/[id]
Body: { "status": "RESOLVED", "adminNote": "メモ" }
```

### 通知送信API

```
POST /api/admin/notifications
Body: { "title": "タイトル", "message": "メッセージ", "type": "SYSTEM" }
```

---

## セキュリティ

### 認証・認可

1. **OAuth認証**: Google/Discord/LINE/Steam でログイン必須
2. **ロールチェック**: `session.user.role === 'ADMIN'` で権限確認
3. **サーバーサイド検証**: 全APIでサーバー側でも権限チェック

### アクセス制限

現在の実装では、管理画面は **インターネットからアクセス可能** です。

追加のセキュリティ対策として以下を推奨：

#### Cloudflare Access（推奨）

1. Cloudflare Zero Trust ダッシュボードにアクセス
2. **Access → Applications** で新規アプリ作成
3. `/admin/*` パスへのアクセスを制限
4. 認証方法（メール、Google、GitHub等）を設定

#### IPアドレス制限

Cloudflare WAF でIPアドレス制限を設定：

1. **Security → WAF → Custom rules**
2. `/admin/*` パスへの特定IP以外のアクセスをブロック

---

## トラブルシューティング

### 管理画面にアクセスできない

1. **ログイン状態を確認**: `/auth/signin` でログイン
2. **ロールを確認**: データベースで `User.role` が `ADMIN` か確認
3. **ADMIN_EMAILS を確認**: 環境変数にメールアドレスが含まれているか確認

### 統計が更新されない

1. **APIを直接確認**: `/api/admin/stats` にアクセス
2. **ブラウザキャッシュをクリア**
3. **サーバーログを確認**: `sudo journalctl -u suisen -f`

### 投稿が削除できない

1. **権限を確認**: ADMINロールでログインしているか
2. **投稿IDを確認**: 存在する投稿IDか
3. **APIエラーを確認**: ブラウザの開発者ツールでネットワークエラーを確認

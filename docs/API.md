# API リファレンス

GameStats API エンドポイント一覧

**Base URL**: `https://api.gamestats.win`

---

## 認証

### NextAuth.js エンドポイント

| Method | Endpoint | 説明 |
|--------|----------|------|
| GET | `/api/auth/signin` | サインインページ |
| GET | `/api/auth/signout` | サインアウト |
| GET | `/api/auth/session` | セッション情報取得 |
| GET | `/api/auth/callback/[provider]` | OAuth コールバック |

### 現在のユーザー情報

```
GET /api/auth/me
```

**認証**: 必須

**レスポンス**:
```json
{
  "id": "user_id",
  "name": "ユーザー名",
  "email": "email@example.com",
  "image": "https://...",
  "role": "USER",
  "isBanned": false
}
```

### モバイルコールバック

```
GET /api/auth/callback/mobile
```

モバイルアプリ用のOAuthコールバック処理。

---

## 投稿 (Posts)

### 投稿一覧取得

```
GET /api/posts
```

**クエリパラメータ**:
| パラメータ | 型 | 説明 |
|-----------|-----|------|
| page | number | ページ番号（デフォルト: 1） |
| limit | number | 取得件数（デフォルト: 50、上限: 100） |
| userId | string | ユーザーIDでフィルタ |
| platform | string | プラットフォームでフィルタ |

**レスポンス**:
```json
{
  "posts": [
    {
      "id": "post_id",
      "title": "投稿タイトル",
      "content": "投稿内容",
      "gameName": "ゲーム名",
      "platform": "PC",
      "rating": 5,
      "createdAt": "2024-01-01T00:00:00Z",
      "user": { "id": "...", "name": "..." },
      "_count": { "likes": 10 }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

### 投稿作成

```
POST /api/posts
```

**認証**: 必須

**リクエストボディ**:
```json
{
  "title": "投稿タイトル",
  "content": "投稿内容",
  "gameName": "ゲーム名",
  "gameImage": "https://...",
  "platform": "PC",
  "rating": 5,
  "isAnonymous": false,
  "anonymousName": null
}
```

### 投稿詳細取得

```
GET /api/posts/[id]
```

### 投稿更新

```
PATCH /api/posts/[id]
```

**認証**: 必須（投稿者本人のみ）

### 投稿削除

```
DELETE /api/posts/[id]
```

**認証**: 必須（投稿者本人またはADMIN）

---

## いいね・リアクション

### いいね

```
POST /api/posts/[id]/like
DELETE /api/posts/[id]/like
```

**認証**: 必須

### リアクション一覧取得

```
GET /api/posts/[id]/reactions
```

### リアクション追加

```
POST /api/posts/[id]/reactions
```

**認証**: 必須

**リクエストボディ**:
```json
{
  "type": "FIRE"
}
```

**リアクションタイプ**: `FIRE`, `HEART`, `THUMBS_UP`, `THUMBS_DOWN`, `LAUGH`, `SAD`

---

## 通報

### 投稿を通報

```
POST /api/posts/[id]/report
```

**認証**: 必須

**リクエストボディ**:
```json
{
  "reason": "SPAM",
  "details": "詳細説明（オプション）"
}
```

**通報理由**: `SPAM`, `HARASSMENT`, `INAPPROPRIATE`, `OTHER`

### プロフィールを通報

```
POST /api/users/[userId]/report
```

**認証**: 必須

**リクエストボディ**: 投稿通報と同じ

**備考**: 自分自身は通報できず、同じプロフィールへの保留中通報は1件に制限されます。

---

## ユーザー

### ユーザープロフィール取得

```
GET /api/users/[userId]
```

### フォロー

```
POST /api/users/[userId]/follow
DELETE /api/users/[userId]/follow
```

**認証**: 必須

### プロフィール更新

```
PATCH /api/user/profile
```

**認証**: 必須

**リクエストボディ**:
```json
{
  "name": "新しい名前",
  "bio": "自己紹介",
  "location": "東京",
  "website": "https://example.com",
  "showSteamProfile": true
}
```

### アカウント削除

```
DELETE /api/user/account
```

**認証**: 必須

---

## 通知

### 通知一覧取得

```
GET /api/notifications
```

**認証**: 必須

### 通知を既読にする

```
POST /api/notifications/[id]/read
```

**認証**: 必須

### 全通知を既読にする

```
POST /api/notifications/read-all
```

**認証**: 必須

### 通知ストリーム（SSE）

```
GET /api/notifications/stream
```

**認証**: 必須

Server-Sent Events でリアルタイム通知を受信。

---

## お問い合わせ

### お問い合わせ送信

```
POST /api/contact
```

**認証**: 必須

**リクエストボディ**:
```json
{
  "type": "BUG_REPORT",
  "subject": "件名",
  "message": "メッセージ本文"
}
```

**タイプ**: `BUG_REPORT`, `FEATURE_REQUEST`, `ACCOUNT_ISSUE`, `OTHER`

---

## ウィッシュリスト

### ウィッシュリスト取得

```
GET /api/wishlist
```

**認証**: 必須

### ウィッシュリストに追加

```
POST /api/wishlist
```

**認証**: 必須

**リクエストボディ**:
```json
{
  "appId": "730",
  "gameName": "Counter-Strike 2",
  "gameImage": "https://..."
}
```

### ウィッシュリストから削除

```
DELETE /api/wishlist/[id]
```

**認証**: 必須

---

## トレンド

### トレンドゲーム取得

```
GET /api/trending-games
```

**レスポンス**:
```json
[
  {
    "id": "1",
    "appId": "730",
    "name": "Counter-Strike 2",
    "playerCount": 1000000,
    "change24h": 5.2
  }
]
```

### トレンドゲーム更新（CRON用）

```
POST /api/trending-games/update
```

**認証**: `Authorization: Bearer ${CRON_SECRET}`

---

## タグ

### タグ一覧取得

```
GET /api/tags
```

---

## サブスクリプション

### サブスクリプション状態取得

```
GET /api/subscription/status
```

**認証**: 必須

### サブスクリプション作成

```
POST /api/subscription/create
```

**認証**: 必須

### サブスクリプションキャンセル

```
POST /api/subscription/cancel
```

**認証**: 必須

---

## バッジ

### バッジ一覧取得

```
GET /api/badges
```

### ユーザーバッジ取得

```
GET /api/user/badges
```

**認証**: 必須

---

## 外部連携

### 連携一覧取得

```
GET /api/user/connections
```

**認証**: 必須

### 連携解除

```
DELETE /api/user/connections/[provider]
```

**認証**: 必須

---

## 管理者API

詳細は [ADMIN.md](./ADMIN.md) を参照。

| Method | Endpoint | 説明 |
|--------|----------|------|
| GET | `/api/admin/stats` | 統計情報 |
| GET | `/api/admin/posts` | 投稿一覧（管理用） |
| DELETE | `/api/admin/posts/[id]` | 投稿削除 |
| PATCH | `/api/admin/posts/[id]` | 投稿復元 |
| GET | `/api/admin/users` | ユーザー一覧 |
| POST | `/api/admin/users/[id]/ban` | ユーザーBAN |
| POST | `/api/admin/users/[id]/unban` | BAN解除 |
| GET | `/api/admin/reports` | 通報一覧（投稿・プロフィール） |
| PATCH | `/api/admin/reports/[id]` | 通報対応 |
| GET | `/api/admin/contact` | 問い合わせ一覧 |
| PATCH | `/api/admin/contact/[id]` | 問い合わせ対応 |
| POST | `/api/admin/notifications` | 通知送信 |

---

## エラーレスポンス

**形式**:
```json
{
  "error": "エラーメッセージ"
}
```

**HTTPステータスコード**:
| コード | 説明 |
|-------|------|
| 400 | Bad Request - リクエストが不正 |
| 401 | Unauthorized - 認証が必要 |
| 403 | Forbidden - 権限がない |
| 404 | Not Found - リソースが見つからない |
| 500 | Internal Server Error - サーバーエラー |

---

## CORS設定

モバイルアプリからのアクセスを許可するため、以下のオリジンが設定されています：

```
ALLOWED_ORIGINS="capacitor://localhost"
```

必要に応じて追加のオリジンを設定できます（カンマ区切り）。


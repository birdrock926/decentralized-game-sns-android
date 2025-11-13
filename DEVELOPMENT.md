# GameStats - 開発ガイド

このドキュメントでは、ローカル開発環境でのUI確認方法と必要な容量について説明します。

## 📱 UIを確認する方法

### 1. ローカル開発サーバー（Web版）

最も簡単な方法です。ブラウザで確認できます。

```bash
# 開発サーバー起動
npm run dev

# ブラウザでアクセス
# http://localhost:3000
```

**確認できるUI:**
- Web版レイアウト（デスクトップ・モバイル両対応）
- 全ての機能（投稿、ゲーム検索、プロフィール等）
- リアルタイム更新（Hot Reload）

**特徴:**
- コード変更が即座に反映
- APIとフロントエンドが同時に動作
- データベース（SQLite）を使用

---

### 2. 静的ビルド確認（Web版 - Cloudflare Pages）

本番環境と同じ静的ファイルを確認できます。

```bash
# Web版ビルド
npm run build:web

# ビルド成果物を確認
ls -la out-web/

# ローカルサーバーで確認（方法1: Node.js）
cd out-web
npx serve

# または（方法2: Python）
cd out-web
python3 -m http.server 8080

# ブラウザでアクセス
# http://localhost:3000 （serve使用時）
# http://localhost:8080 （Python使用時）
```

**注意点:**
- APIは動作しません（別途APIサーバーが必要）
- `NEXT_PUBLIC_API_URL` を設定してAPIサーバーを指定する必要があります

---

### 3. Android版UI確認

Androidエミュレータまたは実機で確認できます。

#### 方法A: Android Studio（推奨）

```bash
# Native版ビルド
npm run build:native

# Android Studioを開く
npm run android:open

# Android Studio内で:
# 1. エミュレータを起動（または実機を接続）
# 2. "Run" ボタンをクリック
```

**確認できるUI:**
- ネイティブアプリレイアウト
- シンプルヘッダー + ボトムタブナビゲーション
- モバイル最適化されたUI

#### 方法B: Capacitor Live Reload（開発中）

リアルタイム更新しながら開発できます。

```bash
# 開発サーバー起動
npm run dev

# capacitor.config.tsを編集
# server.url を 'http://192.168.x.x:3000' に設定
# （あなたのローカルIPアドレス）

# Androidで起動
npx cap run android
```

**メリット:**
- コード変更がリアルタイムで反映
- 開発サーバーに直接接続

---

### 4. iOS版UI確認

Xcodeが必要です（macOSのみ）。

```bash
# Native版ビルド
npm run build:native

# Xcodeを開く
npm run ios:open

# Xcode内で:
# 1. シミュレータを選択
# 2. "Run" ボタンをクリック
```

---

### 5. プラットフォーム別UIの違いを確認

コードで以下を変更して違いを確認できます：

```typescript
// lib/platform.ts で強制的にプラットフォームを変更
export const getPlatform = () => {
  // 'android' | 'ios' | 'web' のいずれかを返す
  return 'android'; // テスト用に固定
};
```

**確認できる違い:**
- **Web版**: フルヘッダー + サイドバー（デスクトップ）
- **Android/iOS版**: シンプルヘッダー + ボトムタブ
- **広告表示**: Web = AdSense、Android/iOS = AdMob

---

### 6. レスポンシブデザインの確認

ブラウザの開発者ツールで確認できます。

```bash
# 開発サーバー起動
npm run dev

# ブラウザで開いた後:
# 1. F12キーで開発者ツールを開く
# 2. デバイスツールバーをクリック（Ctrl+Shift+M）
# 3. 様々な画面サイズを選択
```

**確認すべきデバイス:**
- iPhone 12/13 Pro (390x844)
- iPad Pro (1024x1366)
- Desktop (1920x1080)
- Galaxy S20 (360x800)

---

## 💾 必要なストレージ容量

### 開発環境

| 項目 | 容量 | 説明 |
|------|------|------|
| **ソースコード** | ~50 MB | TypeScript/React/Next.jsコード |
| **node_modules/** | ~500 MB | 依存パッケージ（535個） |
| **データベース（SQLite）** | ~10 MB | 開発用データ（小規模） |
| **ビルドキャッシュ** | ~200 MB | .next/キャッシュ |
| **合計** | **~760 MB** | 最小構成 |

### 本番環境（自宅サーバー）

| 項目 | 容量 | 説明 |
|------|------|------|
| **ソースコード** | ~50 MB | - |
| **node_modules/** | ~500 MB | - |
| **ビルド成果物（.next/）** | ~150 MB | APIサーバー用 |
| **PostgreSQL（DB）** | ~100 MB | 初期状態 |
| **PostgreSQL（成長後）** | ~1-5 GB | 10万投稿、100万ユーザー想定 |
| **ゲームキャッシュ** | ~50 MB | Steam APIキャッシュ |
| **画像キャッシュ** | ~500 MB | ユーザーアップロード画像 |
| **ログファイル** | ~100 MB | PM2ログ |
| **合計（初期）** | **~1.5 GB** | - |
| **合計（成長後）** | **~2.5-6.5 GB** | トラフィック次第 |

### 静的ビルド成果物

| 項目 | 容量 | 説明 |
|------|------|------|
| **out-web/** | ~30 MB | Cloudflare Pages用 |
| **out-native/** | ~30 MB | Android/iOS APK用 |

### Android/iOSアプリ（エンドユーザー）

| 項目 | 容量 | 説明 |
|------|------|------|
| **APK（Android）** | ~10-15 MB | 配布用 |
| **IPA（iOS）** | ~15-20 MB | 配布用 |
| **インストール後** | ~30-40 MB | ユーザー端末 |

---

## 📊 推奨環境

### 開発PC

| 項目 | 推奨 | 最小 |
|------|------|------|
| **RAM** | 16 GB | 8 GB |
| **CPU** | 4コア以上 | 2コア |
| **ストレージ** | 10 GB空き | 5 GB空き |
| **OS** | Windows 10/11, macOS 11+, Ubuntu 20.04+ | - |

### 自宅APIサーバー（本番）

| 項目 | 推奨 | 最小 |
|------|------|------|
| **RAM** | 8 GB | 4 GB |
| **CPU** | 4コア（Intel N100等） | 2コア |
| **ストレージ** | 50 GB SSD | 20 GB SSD |
| **ネットワーク** | 100 Mbps以上 | 50 Mbps以上 |
| **OS** | Ubuntu Server 22.04 LTS | Ubuntu 20.04+ |

### トラフィック別の必要容量（月間）

| 月間アクセス | DB容量 | 画像容量 | 合計 | 通信量 |
|------------|--------|---------|------|--------|
| **~1万** | ~100 MB | ~50 MB | ~150 MB | ~5 GB |
| **~10万** | ~500 MB | ~200 MB | ~700 MB | ~25 GB |
| **~50万** | ~2 GB | ~1 GB | ~3 GB | ~50 GB |
| **~100万** | ~5 GB | ~3 GB | ~8 GB | ~100 GB |

---

## 🔧 容量を節約する方法

### 1. データベースのクリーンアップ

```bash
# 古いセッションを削除
npm run clear-sessions

# 30日以上古いキャッシュを削除
# prismaスクリプトで定期実行
```

### 2. 画像の最適化

```bash
# Sharp（自動で最適化済み）
# next.config.js で unoptimized: false に設定
```

### 3. ログのローテーション

```bash
# PM2ログローテーション設定
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### 4. ビルド成果物の削除

```bash
# 不要なビルドファイルを削除
rm -rf .next out-web out-native node_modules/.cache
```

---

## 🚀 パフォーマンス最適化

### 開発環境

- **SSDを使用**: ビルド速度が3-5倍向上
- **node_modules削除後の再インストール**: 定期的に実行
- **Incremental Static Regeneration（ISR）**: 使用していない（完全静的）

### 本番環境

- **PostgreSQLインデックス**: 自動で最適化済み
- **ゲームキャッシュ**: 5分間有効（CACHE_DURATION_SECONDS）
- **Cloudflare Pages CDN**: 自動キャッシュ（世界中に配信）

---

## 📝 まとめ

### 開発に必要な容量
- **最小**: 5 GB（node_modules込み）
- **推奨**: 10 GB（ビルド成果物含む）

### 本番運用に必要な容量（自宅サーバー）
- **初期**: 1.5 GB
- **成長後**: 2.5-6.5 GB（トラフィック次第）

### エンドユーザー（アプリインストール）
- **Android/iOS**: 30-40 MB

---

## 🛠️ トラブルシューティング

### 容量不足エラー

```bash
# ディスク使用量確認
df -h

# node_modules削除
rm -rf node_modules
npm install

# ビルドキャッシュ削除
rm -rf .next out-web out-native
```

### メモリ不足エラー

```bash
# Node.jsのメモリ上限を増やす
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

---

以上で、UIの確認方法と必要な容量について説明しました。

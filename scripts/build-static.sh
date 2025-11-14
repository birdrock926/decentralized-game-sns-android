#!/bin/bash

# 静的ビルドスクリプト
# APIルートを一時的に除外して静的エクスポートを実行

set -e

BUILD_TARGET=$1

if [ -z "$BUILD_TARGET" ]; then
  echo "Usage: ./scripts/build-static.sh [web|native]"
  exit 1
fi

echo "📦 Building static files for: $BUILD_TARGET"

# APIディレクトリと動的ルートを一時的に移動（appディレクトリ外へ）
if [ -d "app/api" ]; then
  echo "🔄 Temporarily moving app/api to .api-backup/"
  mv app/api .api-backup
fi

# 動的ルートページとサーバーコンポーネントページを一時的に移動
# ただし、ゲーム詳細ページは静的生成するため除外しない
echo "🔄 Temporarily hiding dynamic route pages and server component pages"
mkdir -p .dynamic-routes-backup
find app -path '*/\[*\]/page.tsx' -not -path '*/api/*' -not -path 'app/games/\[platform\]/\[id\]/page.tsx' -exec bash -c 'mkdir -p ".dynamic-routes-backup/$(dirname "{}")"; mv "{}" ".dynamic-routes-backup/{}"' \; 2>/dev/null || true

# force-dynamicを使用しているページも一時的に移動
for page in app/articles/page.tsx app/sales/page.tsx app/trending/page.tsx; do
  if [ -f "$page" ]; then
    mkdir -p ".dynamic-routes-backup/$(dirname "$page")"
    mv "$page" ".dynamic-routes-backup/$page"
  fi
done

# ビルド実行（エラー時も復元できるようtrapを設定）
trap '
  echo "🔄 Restoring files"
  if [ -d ".api-backup" ]; then mv .api-backup app/api; fi
  if [ -d ".dynamic-routes-backup" ]; then
    find .dynamic-routes-backup -name "page.tsx" -exec bash -c '\''target="$(echo "$0" | sed "s|^.dynamic-routes-backup/||")"; mkdir -p "$(dirname "$target")"; mv "$0" "$target"'\'' {} \; 2>/dev/null || true
    rm -rf .dynamic-routes-backup
  fi
  find app -name "*.forcedynamic" -exec bash -c '\''mv "$0" "$(echo "$0" | sed "s/.forcedynamic$//")"'\'' {} \; 2>/dev/null || true
' EXIT

if [ "$BUILD_TARGET" = "web" ]; then
  echo "🌐 Building for Web (Cloudflare Pages)"
  NEXT_PUBLIC_BUILD_TARGET=static-web npm run build
elif [ "$BUILD_TARGET" = "native" ]; then
  echo "📱 Building for Native (Android/iOS)"
  NEXT_PUBLIC_BUILD_TARGET=static-native npm run build
else
  echo "❌ Invalid target: $BUILD_TARGET"
  exit 1
fi

# ファイルを復元
echo "🔄 Restoring app/api and dynamic route pages"
if [ -d ".api-backup" ]; then
  mv .api-backup app/api
fi
if [ -d ".dynamic-routes-backup" ]; then
  find .dynamic-routes-backup -name "page.tsx" -exec bash -c 'target="$(echo "$0" | sed "s|^.dynamic-routes-backup/||")"; mkdir -p "$(dirname "$target")"; mv "$0" "$target"' {} \; 2>/dev/null || true
  rm -rf .dynamic-routes-backup
fi
find app -name "*.forcedynamic" -exec bash -c 'mv "$0" "$(echo "$0" | sed "s/.forcedynamic$//")"' {} \; 2>/dev/null || true

echo "✅ Build completed successfully!"

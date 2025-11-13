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

# APIディレクトリを一時的に移動（appディレクトリ外へ）
if [ -d "app/api" ]; then
  echo "🔄 Temporarily moving app/api to .api-backup/"
  mv app/api .api-backup
fi

# ビルド実行（エラー時も復元できるようtrapを設定）
trap 'if [ -d ".api-backup" ]; then echo "🔄 Restoring app/api"; mv .api-backup app/api; fi' EXIT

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

# APIディレクトリを復元
if [ -d ".api-backup" ]; then
  echo "🔄 Restoring app/api"
  mv .api-backup app/api
fi

echo "✅ Build completed successfully!"

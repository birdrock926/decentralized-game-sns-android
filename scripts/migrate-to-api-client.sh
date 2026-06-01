#!/bin/bash

# API呼び出しをaxiosからapiClientに移行するスクリプト

echo "API呼び出しをapiClientに移行中..."

# app/ と components/ 配下のTSX/TSファイルを対象
files=$(find app components -name "*.tsx" -o -name "*.ts" | grep -v "node_modules" | grep -v "api-client.ts")

for file in $files; do
  # axiosを使っているか確認
  if grep -q "from 'axios'" "$file"; then
    echo "Processing: $file"

    # import axios from 'axios' を import apiClient from '@/lib/api-client' に置換
    sed -i "s/import axios from 'axios'/import apiClient from '@\/lib\/api-client'/" "$file"

    # axios.get → apiClient.get など
    sed -i "s/axios\.get/apiClient.get/g" "$file"
    sed -i "s/axios\.post/apiClient.post/g" "$file"
    sed -i "s/axios\.put/apiClient.put/g" "$file"
    sed -i "s/axios\.patch/apiClient.patch/g" "$file"
    sed -i "s/axios\.delete/apiClient.delete/g" "$file"
  fi
done

echo "移行完了！"
echo "確認してください: git diff"

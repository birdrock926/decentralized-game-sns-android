# GameStats クイックスタート ⚡

たった5分で始められる！最小限の手順でGameStatsを動かす方法。

## 📝 最小限の手順

### 1. プロジェクトのダウンロード

```bash
git clone <リポジトリURL>
cd suisen
```

### 2. 依存関係のインストール

```bash
npm install
```

### 3. 環境変数ファイルの作成 ⭐ **超重要！**

**Windowsの場合:**
```bash
copy .env.example .env
```

**Mac/Linuxの場合:**
```bash
cp .env.example .env
```

### 4. 環境変数の編集

`.env` ファイルを開いて、`NEXTAUTH_SECRET` を変更します。

**Windowsの場合 (PowerShell):**
```powershell
# 秘密鍵を生成
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))

# 出力された文字列をコピーして、.envファイルのNEXTAUTH_SECRETに貼り付け
```

**Mac/Linuxの場合:**
```bash
# 秘密鍵を生成
openssl rand -base64 32

# 出力された文字列をコピーして、.envファイルのNEXTAUTH_SECRETに貼り付け
```

**最低限の.envファイル内容:**
```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="（上で生成した秘密鍵）"
```

### 5. データベースのセットアップ

```bash
npx prisma generate
npx prisma db push
```

**期待される出力:**
```
🚀  Your database is now in sync with your Prisma schema.
```

### 6. アプリの起動

```bash
npm run dev
```

### 7. ブラウザでアクセス

http://localhost:3000

---

## ❌ よくあるエラーと解決方法

### エラー: "Environment variable not found: DATABASE_URL"

**原因:** `.env` ファイルが作成されていない

**解決方法:**
```bash
# Windowsの場合
copy .env.example .env

# Mac/Linuxの場合
cp .env.example .env
```

その後、再度 `npx prisma db push` を実行

---

### エラー: "Port 3000 is already in use"

**原因:** ポート3000が既に使用されている

**解決方法:**

**Windowsの場合:**
```bash
netstat -ano | findstr :3000
taskkill /PID <表示されたPID> /F
```

**Mac/Linuxの場合:**
```bash
lsof -ti:3000 | xargs kill -9
```

または別のポートを使用:
```bash
npm run dev -- -p 3001
```

---

### エラー: ログインができない

**原因:** OAuth設定がまだ済んでいない

**解決方法:**

ログイン機能を使うには、Google/Twitter APIの設定が必要です。
詳細は `docs/SETUP.md` の「OAuth設定」セクションを参照してください。

**または:** API設定なしでアプリを試すには、`npx prisma studio` でユーザーを直接作成できます。

---

## 🚀 次のステップ

動作確認ができたら:

1. **OAuth設定** - Google/Twitterログインを有効化
2. **Steam API設定** - ゲーム検索機能を有効化
3. **管理者権限の取得** - `npx prisma studio` でroleを`ADMIN`に変更

詳細な手順は `docs/SETUP.md` を参照してください。

---

## 📚 ドキュメント

- **詳細セットアップ**: `docs/SETUP.md`
- **運用ガイド**: `docs/OPERATIONAL_GUIDE.md`
- **トラブルシューティング**: `docs/SETUP.md` のセクション7

---

**最終更新**: 2025-01-06

# お問い合わせフォーム設定ガイド

お問い合わせフォームからのメール送信機能を設定する方法を説明します。

## 概要

お問い合わせフォームは以下の3つのオプションをサポートしています：

1. **Resend** (推奨) - モダンで使いやすいメールAPI
2. **SendGrid** - 高機能なメールサービス
3. **コンソール/DBログ** - メールサービス未設定時のフォールバック

---

## オプション1: Resend（推奨）

### 特徴

- ✅ シンプルで使いやすいAPI
- ✅ 無料プラン: 月100通まで
- ✅ 優れたドキュメント
- ✅ Next.js との相性が良い

### セットアップ手順

#### 1. Resendアカウントを作成

https://resend.com/ にアクセスしてアカウントを作成

#### 2. APIキーを取得

1. ダッシュボードで "API Keys" セクションへ移動
2. "Create API Key" をクリック
3. キーをコピー（一度しか表示されません）

#### 3. ドメインを検証（オプションだが推奨）

無料プランでもカスタムドメインから送信できます：

1. "Domains" セクションへ移動
2. ドメインを追加
3. DNS設定にSPF、DKIM、DMARCレコードを追加

#### 4. 環境変数を設定

`.env`ファイルに以下を追加：

```env
# Resend API Key
RESEND_API_KEY="re_xxxxxxxxxxxxxxxxxxxxx"

# メール送信元
CONTACT_FROM_EMAIL="noreply@yourdomain.com"

# メール送信先（お問い合わせを受信するメールアドレス）
CONTACT_TO_EMAIL="support@yourdomain.com"
```

**注意:** ドメイン検証していない場合は、Resendの検証済みドメインを使用：
```env
CONTACT_FROM_EMAIL="onboarding@resend.dev"
```

#### 5. 動作確認

```bash
# 開発サーバーを再起動
npm run dev

# お問い合わせフォームからテスト送信
# http://localhost:3000/contact
```

---

## オプション2: SendGrid

### 特徴

- ✅ 高機能なメールサービス
- ✅ 無料プラン: 月100通まで
- ✅ 詳細な分析機能
- ✅ 大規模運用に対応

### セットアップ手順

#### 1. SendGridアカウントを作成

https://sendgrid.com/ にアクセスしてアカウントを作成

#### 2. APIキーを取得

1. Settings → API Keys へ移動
2. "Create API Key" をクリック
3. Full Access または Mail Send 権限を付与
4. キーをコピー

#### 3. 送信元メールアドレスを検証

1. Settings → Sender Authentication へ移動
2. Single Sender Verification または Domain Authentication を設定
3. メールアドレスを検証

#### 4. 環境変数を設定

`.env`ファイルに以下を追加：

```env
# SendGrid API Key
SENDGRID_API_KEY="SG.xxxxxxxxxxxxxxxxxxxxx"

# メール送信元（検証済みのアドレス）
CONTACT_FROM_EMAIL="noreply@yourdomain.com"

# メール送信先
CONTACT_TO_EMAIL="support@yourdomain.com"
```

#### 5. 動作確認

```bash
# 開発サーバーを再起動
npm run dev

# お問い合わせフォームからテスト送信
```

---

## オプション3: コンソール/DBログ（フォールバック）

メールサービスを設定していない場合、自動的にコンソールログに出力されます。

### 動作

- お問い合わせ内容がコンソールに出力される
- レート制限（3回/時間）は適用される
- ユーザーには「送信完了」メッセージが表示される

### ログの確認

```bash
# サーバーログを確認
npm run dev

# お問い合わせ送信後、コンソールに以下のような出力
📧 New Contact Form Submission: {
  timestamp: '2024-01-15T12:00:00.000Z',
  name: '山田太郎',
  email: 'test@example.com',
  subject: 'テスト',
  message: 'これはテストメッセージです。'
}
```

### データベースへの保存（オプション）

お問い合わせ内容をデータベースに保存したい場合：

#### 1. Prismaスキーマに追加

`prisma/schema.prisma`:

```prisma
model ContactMessage {
  id        String   @id @default(cuid())
  name      String
  email     String
  subject   String
  message   String   @db.Text
  createdAt DateTime @default(now())

  @@index([createdAt])
}
```

#### 2. マイグレーション

```bash
npx prisma migrate dev --name add_contact_messages
npx prisma generate
```

#### 3. APIエンドポイントを更新

`app/api/contact/route.ts`の`logContactToDatabase`関数のコメントを解除：

```typescript
import { prisma } from '@/lib/prisma';

function logContactToDatabase(data: ContactFormData) {
  // コンソールにログ出力
  console.log('📧 New Contact Form Submission:', data);

  // データベースに保存
  await prisma.contactMessage.create({
    data: {
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
    },
  });
}
```

---

## レート制限

お問い合わせフォームには以下のレート制限が適用されています：

- **制限**: 3回/時間/IPアドレス
- **目的**: スパム防止
- **変更方法**: `app/api/contact/route.ts`の最後の行を編集

```typescript
export const POST = withRateLimit(handleContact, {
  windowMs: 60 * 60 * 1000, // 1時間
  maxRequests: 3, // 3回まで（これを変更）
});
```

---

## トラブルシューティング

### メールが送信されない

**確認事項:**
1. APIキーが正しく設定されているか `.env` を確認
2. 送信元メールアドレスが検証済みか確認
3. サーバーログでエラーメッセージを確認
4. 環境変数が読み込まれているか確認: `console.log(process.env.RESEND_API_KEY)`

### メールが迷惑メールフォルダに入る

**解決策:**
1. ドメイン検証を完了させる（SPF、DKIM、DMARC）
2. カスタムドメインから送信する
3. 送信元アドレスに "noreply" 以外の名前を使用
4. メール本文に適切な内容を含める

### レート制限エラー

**エラー:** "Too many requests"

**解決策:**
1. 1時間待つ
2. レート制限設定を緩和（上記参照）
3. 開発中はIPアドレスをホワイトリストに追加（カスタマイズ）

---

## 本番環境での推奨設定

### セキュリティ

```env
# 本番環境の.env
RESEND_API_KEY="本番環境のAPIキー"
CONTACT_FROM_EMAIL="noreply@yourdomain.com"
CONTACT_TO_EMAIL="support@yourdomain.com"

# カスタムドメインを使用（検証済み）
# SPF、DKIM、DMARCを設定
```

### 監視

- Resend/SendGridのダッシュボードで送信状況を監視
- エラーログを定期的に確認
- バウンスレートをチェック

### バックアップ

複数のメールサービスを設定：

```typescript
// Resendが失敗したらSendGridにフォールバック
if (process.env.RESEND_API_KEY) {
  try {
    await sendViaResend();
  } catch (error) {
    await sendViaSendGrid();
  }
}
```

---

## コスト比較

| サービス | 無料プラン | 有料プラン |
|---------|-----------|-----------|
| **Resend** | 100通/月 | $20/月〜 (50,000通) |
| **SendGrid** | 100通/日 | $19.95/月〜 (50,000通) |

**推奨:** 小〜中規模の場合はResend、大規模の場合はSendGrid

---

## 参考リンク

- [Resend公式ドキュメント](https://resend.com/docs)
- [SendGrid公式ドキュメント](https://docs.sendgrid.com/)
- [Next.js Email送信ガイド](https://nextjs.org/learn)
- [SPF/DKIM/DMARC設定ガイド](https://www.cloudflare.com/learning/email-security/dmarc-dkim-spf/)

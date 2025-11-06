import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withRateLimit } from '@/lib/with-rate-limit';
import { RateLimitPresets } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const contactSchema = z.object({
  name: z.string().min(1, '名前は必須です'),
  email: z.string().email('有効なメールアドレスを入力してください'),
  subject: z.string().min(1, '件名は必須です'),
  message: z.string().min(10, 'メッセージは10文字以上で入力してください'),
});

type ContactFormData = z.infer<typeof contactSchema>;

async function handleContact(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = contactSchema.parse(body);

    // Option 1: メールサービス（Resend）を使用
    // Resend APIキーが設定されている場合
    if (process.env.RESEND_API_KEY) {
      try {
        const resendResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: process.env.CONTACT_FROM_EMAIL || 'noreply@gamestats.com',
            to: process.env.CONTACT_TO_EMAIL || 'support@gamestats.com',
            reply_to: validatedData.email,
            subject: `[お問い合わせ] ${validatedData.subject}`,
            html: `
              <h2>新しいお問い合わせ</h2>
              <p><strong>名前:</strong> ${validatedData.name}</p>
              <p><strong>メール:</strong> ${validatedData.email}</p>
              <p><strong>件名:</strong> ${validatedData.subject}</p>
              <hr>
              <p><strong>メッセージ:</strong></p>
              <p>${validatedData.message.replace(/\n/g, '<br>')}</p>
            `,
          }),
        });

        if (!resendResponse.ok) {
          throw new Error('Failed to send email via Resend');
        }

        console.log('✅ Email sent via Resend');
      } catch (error) {
        console.error('Resend email error:', error);
        // Fallback to logging if email fails
        logContactToDatabase(validatedData);
      }
    }
    // Option 2: SendGridを使用
    else if (process.env.SENDGRID_API_KEY) {
      try {
        const sendgridResponse = await fetch('https://api.sendgrid.com/v3/mail/send', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.SENDGRID_API_KEY}`,
          },
          body: JSON.stringify({
            personalizations: [
              {
                to: [{ email: process.env.CONTACT_TO_EMAIL || 'support@gamestats.com' }],
                subject: `[お問い合わせ] ${validatedData.subject}`,
              },
            ],
            from: {
              email: process.env.CONTACT_FROM_EMAIL || 'noreply@gamestats.com',
            },
            reply_to: {
              email: validatedData.email,
            },
            content: [
              {
                type: 'text/html',
                value: `
                  <h2>新しいお問い合わせ</h2>
                  <p><strong>名前:</strong> ${validatedData.name}</p>
                  <p><strong>メール:</strong> ${validatedData.email}</p>
                  <p><strong>件名:</strong> ${validatedData.subject}</p>
                  <hr>
                  <p><strong>メッセージ:</strong></p>
                  <p>${validatedData.message.replace(/\n/g, '<br>')}</p>
                `,
              },
            ],
          }),
        });

        if (!sendgridResponse.ok) {
          throw new Error('Failed to send email via SendGrid');
        }

        console.log('✅ Email sent via SendGrid');
      } catch (error) {
        console.error('SendGrid email error:', error);
        // Fallback to logging if email fails
        logContactToDatabase(validatedData);
      }
    }
    // Option 3: メールサービスが未設定の場合、データベースに保存
    else {
      console.warn('⚠️ No email service configured. Logging to database/console.');
      logContactToDatabase(validatedData);
    }

    return NextResponse.json(
      {
        success: true,
        message: 'お問い合わせを受け付けました。',
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors },
        { status: 400 }
      );
    }

    console.error('Contact form error:', error);
    return NextResponse.json(
      { success: false, error: 'お問い合わせの送信に失敗しました。' },
      { status: 500 }
    );
  }
}

/**
 * お問い合わせ内容をコンソールとデータベースにログ
 * メールサービスが設定されていない場合のフォールバック
 */
function logContactToDatabase(data: ContactFormData) {
  // コンソールにログ出力
  console.log('📧 New Contact Form Submission:', {
    timestamp: new Date().toISOString(),
    name: data.name,
    email: data.email,
    subject: data.subject,
    message: data.message,
  });

  // TODO: 必要に応じてPrismaでデータベースに保存
  // 例: ContactMessage テーブルを作成して保存
  /*
  await prisma.contactMessage.create({
    data: {
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
    },
  });
  */
}

// レート制限を適用: 3回/時間
export const POST = withRateLimit(handleContact, {
  windowMs: 60 * 60 * 1000, // 1時間
  maxRequests: 3, // 3回まで
});

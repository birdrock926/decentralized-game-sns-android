'use client';

import { Mail } from 'lucide-react';
import Card from '@/components/ui/Card';

export default function ContactPage() {
  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Mail className="text-primary-500" size={32} />
          <h1 className="text-4xl font-bold">
            <span className="gradient-text">お問い合わせ</span>
          </h1>
        </div>

        <Card className="p-6 bg-dark-800/50">
          <p className="text-gray-400 mb-6 text-center">
            ご質問、ご意見、バグ報告など、お気軽にお問い合わせください
          </p>

          {/* Google Form Embed */}
          <div className="w-full" style={{ minHeight: '1000px' }}>
            <iframe
              src="https://docs.google.com/forms/d/e/1FAIpQLSdrNLBmND4-kzrjT7xjLLOjasofgxPSWfmSmPo9vAS0y69jcA/viewform?embedded=true"
              width="100%"
              height="1000"
              frameBorder="0"
              marginHeight={0}
              marginWidth={0}
              className="rounded-lg"
            >
              読み込んでいます…
            </iframe>
          </div>

          <div className="mt-6 p-4 bg-primary-500/10 border border-primary-500/30 rounded-lg">
            <p className="text-sm text-gray-300 text-center">
              💡 フォームが表示されない場合は、
              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLSdrNLBmND4-kzrjT7xjLLOjasofgxPSWfmSmPo9vAS0y69jcA/viewform"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-400 hover:underline ml-1"
              >
                こちらから直接アクセス
              </a>
              してください
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Send } from 'lucide-react';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';
import { useTranslation } from '@/lib/i18n';

export default function ContactPage() {
  const { t } = useTranslation();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const contactSchema = z.object({
    name: z.string().min(1, t('contact.nameRequired')),
    email: z.string().email(t('contact.emailInvalid')),
    subject: z.string().min(1, t('contact.subjectRequired')),
    message: z.string().min(10, t('contact.messageRequired')),
  });

  type ContactFormData = z.infer<typeof contactSchema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || t('contact.errorMessage'));
      }

      setIsSubmitted(true);
      toast.success(t('contact.successToast'));
      reset();

      setTimeout(() => {
        setIsSubmitted(false);
      }, 5000);
    } catch (error) {
      console.error('Contact form error:', error);
      toast.error(error instanceof Error ? error.message : t('contact.errorMessage'));
    }
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Mail className="text-primary-500" size={32} />
          <h1 className="text-4xl font-bold">
            <span className="gradient-text">{t('contact.title')}</span>
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">{t('contact.formTitle')}</h2>
            <p className="text-gray-400 mb-6">
              {t('contact.description')}
            </p>

            {isSubmitted && (
              <div className="mb-6 p-4 bg-green-500/10 border border-green-500/50 rounded-lg">
                <p className="text-green-500 text-sm">
                  {t('contact.successMessage')}
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label={t('contact.name')}
                placeholder={t('contact.namePlaceholder')}
                error={errors.name?.message}
                {...register('name')}
              />

              <Input
                label={t('contact.email')}
                type="email"
                placeholder={t('contact.emailPlaceholder')}
                error={errors.email?.message}
                {...register('email')}
              />

              <Input
                label={t('contact.subject')}
                placeholder={t('contact.subjectPlaceholder')}
                error={errors.subject?.message}
                {...register('subject')}
              />

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  {t('contact.message')}
                </label>
                <textarea
                  rows={6}
                  placeholder={t('contact.messagePlaceholder')}
                  className="w-full px-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none"
                  {...register('message')}
                />
                {errors.message && (
                  <p className="mt-1 text-sm text-red-500">{errors.message.message}</p>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                leftIcon={<Send size={20} />}
                className="w-full"
              >
                {t('button.send')}
              </Button>
            </form>
          </Card>

          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">{t('contact.faqTitle')}</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold mb-2">{t('contact.faq1Q')}</h3>
                  <p className="text-gray-400 text-sm">
                    {t('contact.faq1A')}
                  </p>
                </div>

                <div>
                  <h3 className="font-bold mb-2">{t('contact.faq2Q')}</h3>
                  <p className="text-gray-400 text-sm">
                    {t('contact.faq2A')}
                  </p>
                </div>

                <div>
                  <h3 className="font-bold mb-2">{t('contact.faq3Q')}</h3>
                  <p className="text-gray-400 text-sm">
                    {t('contact.faq3A')}
                  </p>
                </div>

                <div>
                  <h3 className="font-bold mb-2">{t('contact.faq4Q')}</h3>
                  <p className="text-gray-400 text-sm">
                    {t('contact.faq4A')}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">{t('contact.otherMethods')}</h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-400 mb-1">{t('contact.twitter')}</p>
                  <a href="https://twitter.com/gamestats" target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:underline">
                    @gamestats
                  </a>
                </div>

                <div>
                  <p className="text-sm text-gray-400 mb-1">{t('contact.emailAddress')}</p>
                  <a href="mailto:support@gamestats.example.com" className="text-primary-400 hover:underline">
                    support@gamestats.example.com
                  </a>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

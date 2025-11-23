'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar, Eye, User, ArrowLeft } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';
import apiClient from '@/lib/api-client';
import DOMPurify from 'dompurify';



interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  coverImage?: string;
  publishedAt: string;
  views: number;
  author: {
    id: string;
    name: string;
    image?: string;
    role: string;
  };
  tags: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
  adPositions?: number[];
}

export default function ArticlePage() {
  const params = useParams();
  const slug = params.slug as string;
  const [article, setArticle] = useState<Article | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const response = await apiClient.get(`/api/articles/${slug}`);
        setArticle(response.data);
      } catch (error) {
        console.error('Error fetching article:', error);
        setArticle(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticle();
  }, [slug]);

  // Sanitize HTML content to prevent XSS attacks
  // Must be called before any early returns to follow React hooks rules
  const sanitizedContent = useMemo(() => {
    if (!article?.content) return '';
    return DOMPurify.sanitize(article.content, {
      ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 's', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
                     'ul', 'ol', 'li', 'a', 'img', 'blockquote', 'pre', 'code', 'hr', 'table',
                     'thead', 'tbody', 'tr', 'th', 'td', 'div', 'span'],
      ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'target', 'rel'],
      ALLOW_DATA_ATTR: false,
    });
  }, [article?.content]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" text="記事を読み込み中..." />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-gray-400">記事が見つかりませんでした</p>
          <Link href="/articles" className="mt-4 inline-block">
            <Button>記事一覧に戻る</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const renderContentWithAds = () => {
    if (!article.adPositions || article.adPositions.length === 0) {
      return (
        <div className="prose prose-invert max-w-none">
          <div dangerouslySetInnerHTML={{ __html: sanitizedContent }} />
        </div>
      );
    }

    const content = sanitizedContent;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;

    article.adPositions.sort((a, b) => a - b).forEach((position, idx) => {
      if (position > lastIndex && position < content.length) {
        parts.push(
          <div
            key={`content-${idx}`}
            className="prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{
              __html: content.slice(lastIndex, position),
            }}
          />
        );

        parts.push(
          <div
            key={`ad-${idx}`}
            className="my-8 p-8 bg-dark-800 border-2 border-dashed border-dark-600 rounded-lg text-center text-gray-500"
          >
            広告スペース ({idx + 1})
          </div>
        );

        lastIndex = position;
      }
    });

    if (lastIndex < content.length) {
      parts.push(
        <div
          key="content-final"
          className="prose prose-invert max-w-none"
          dangerouslySetInnerHTML={{
            __html: content.slice(lastIndex),
          }}
        />
      );
    }

    return <>{parts}</>;
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <Link href="/articles" className="inline-block mb-6">
          <Button variant="ghost" leftIcon={<ArrowLeft size={18} />}>
            記事一覧に戻る
          </Button>
        </Link>

        <Card className="overflow-hidden">
          {article.coverImage && (
            <div className="relative h-96 w-full bg-dark-900">
              <Image
                src={article.coverImage}
                alt={article.title}
                fill
                className="object-cover"
              />
            </div>
          )}

          <div className="p-8">
            <h1 className="text-4xl font-bold mb-4">{article.title}</h1>

            <div className="flex items-center gap-6 mb-6 text-sm text-gray-400 pb-6 border-b border-dark-700">
              <div className="flex items-center gap-2">
                {article.author.image ? (
                  <Image
                    src={article.author.image}
                    alt={article.author.name || 'Author'}
                    width={32}
                    height={32}
                    className="rounded-full"
                  />
                ) : (
                  <User size={20} />
                )}
                <span className="font-medium">{article.author.name}</span>
                {article.author.role !== 'USER' && (
                  <Badge variant="primary">{article.author.role}</Badge>
                )}
              </div>

              <div className="flex items-center gap-1">
                <Calendar size={16} />
                <span>
                  {formatDistanceToNow(new Date(article.publishedAt), {
                    addSuffix: true,
                    locale: ja,
                  })}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <Eye size={16} />
                <span>{article.views.toLocaleString()} views</span>
              </div>
            </div>

            {article.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {article.tags.map((tag) => (
                  <Link key={tag.id} href={`/tags/${tag.slug}`}>
                    <Badge variant="secondary" className="hover:bg-primary-500/20 cursor-pointer">
                      {tag.name}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}

            {article.excerpt && (
              <div className="p-4 bg-dark-900/50 rounded-lg border-l-4 border-primary-500 mb-8">
                <p className="text-gray-300 italic">{article.excerpt}</p>
              </div>
            )}

            <div className="prose prose-invert prose-lg max-w-none">
              {renderContentWithAds()}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

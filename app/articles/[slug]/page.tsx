import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar, Eye, User, ArrowLeft } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';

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

async function getArticle(slug: string): Promise<Article | null> {
  try {
    const res = await fetch(
      `${process.env.NEXTAUTH_URL}/api/articles/${slug}`,
      {
        next: { revalidate: 300 }, // Cache for 5 minutes
      }
    );

    if (!res.ok) {
      return null;
    }

    return res.json();
  } catch (error) {
    console.error('Error fetching article:', error);
    return null;
  }
}

export default async function ArticlePage({
  params,
}: {
  params: { slug: string };
}) {
  const article = await getArticle(params.slug);

  if (!article) {
    notFound();
  }

  // Insert ads at specified positions
  const renderContentWithAds = () => {
    if (!article.adPositions || article.adPositions.length === 0) {
      return (
        <div className="prose prose-invert max-w-none">
          <div dangerouslySetInnerHTML={{ __html: article.content }} />
        </div>
      );
    }

    // Split content by character positions and insert ad placeholders
    const content = article.content;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;

    article.adPositions.sort((a, b) => a - b).forEach((position, idx) => {
      if (position > lastIndex && position < content.length) {
        // Add content before ad
        parts.push(
          <div
            key={`content-${idx}`}
            className="prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{
              __html: content.slice(lastIndex, position),
            }}
          />
        );

        // Add ad placeholder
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

    // Add remaining content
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
        {/* Back Button */}
        <Link href="/articles" className="inline-block mb-6">
          <Button variant="ghost" leftIcon={<ArrowLeft size={18} />}>
            記事一覧に戻る
          </Button>
        </Link>

        {/* Article Card */}
        <Card className="overflow-hidden">
          {/* Cover Image */}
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
            {/* Title */}
            <h1 className="text-4xl font-bold mb-4">{article.title}</h1>

            {/* Meta */}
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

            {/* Tags */}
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

            {/* Excerpt */}
            {article.excerpt && (
              <div className="p-4 bg-dark-900/50 rounded-lg border-l-4 border-primary-500 mb-8">
                <p className="text-gray-300 italic">{article.excerpt}</p>
              </div>
            )}

            {/* Content with Ads */}
            <div className="prose prose-invert prose-lg max-w-none">
              {renderContentWithAds()}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const article = await getArticle(params.slug);

  if (!article) {
    return {
      title: '記事が見つかりません',
    };
  }

  return {
    title: article.title,
    description: article.excerpt || article.title,
  };
}

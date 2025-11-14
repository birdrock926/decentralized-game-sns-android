import Link from 'next/link';
import Image from 'next/image';
import { BookOpen, Calendar, Eye, User } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { formatDistanceToNow } from 'date-fns';
import { ja } from 'date-fns/locale';

export const dynamic = 'force-dynamic';

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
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
}

async function getArticles(page: number = 1) {
  const res = await fetch(
    `${process.env.NEXTAUTH_URL}/api/articles?page=${page}&limit=12&published=true`,
    {
      next: { revalidate: 300 }, // Cache for 5 minutes
    }
  );

  if (!res.ok) {
    return { articles: [], pagination: null };
  }

  return res.json();
}

export default async function ArticlesPage() {
  const { articles, pagination } = await getArticles();

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <BookOpen className="text-primary-500" size={32} />
            <h1 className="text-4xl font-bold">
              <span className="gradient-text">記事</span>
            </h1>
          </div>
        </div>

        {/* Articles Grid */}
        {articles.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-gray-400">まだ記事がありません</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article: Article) => (
              <Link key={article.id} href={`/articles/${article.slug}`}>
                <Card hover className="h-full overflow-hidden">
                  {/* Cover Image */}
                  {article.coverImage && (
                    <div className="relative h-48 w-full bg-dark-900">
                      <Image
                        src={article.coverImage}
                        alt={article.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}

                  <div className="p-6">
                    {/* Title */}
                    <h2 className="text-xl font-bold mb-2 line-clamp-2 hover:text-primary-400 transition-colors">
                      {article.title}
                    </h2>

                    {/* Excerpt */}
                    {article.excerpt && (
                      <p className="text-gray-400 text-sm mb-4 line-clamp-3">
                        {article.excerpt}
                      </p>
                    )}

                    {/* Tags */}
                    {article.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {article.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag.id} variant="secondary">
                            {tag.name}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {/* Meta */}
                    <div className="flex items-center justify-between text-xs text-gray-500 border-t border-dark-700 pt-4">
                      <div className="flex items-center gap-2">
                        {article.author.image ? (
                          <Image
                            src={article.author.image}
                            alt={article.author.name || 'Author'}
                            width={20}
                            height={20}
                            className="rounded-full"
                          />
                        ) : (
                          <User size={16} />
                        )}
                        <span>{article.author.name}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          <Eye size={14} />
                          <span>{article.views}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar size={14} />
                          <span>
                            {formatDistanceToNow(new Date(article.publishedAt), {
                              addSuffix: true,
                              locale: ja,
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export const metadata = {
  title: '記事 - GameStats',
  description: 'ゲームに関する記事を読む',
};

'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useMemo } from 'react';
import { useMutation } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import { toast } from 'react-hot-toast';
import { PenTool, Upload, Image as ImageIcon, Eye, Save, X } from 'lucide-react';
import Image from 'next/image';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Loading from '@/components/ui/Loading';
import DOMPurify from 'dompurify';

export default function NewArticlePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // SEO fields
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [keywords, setKeywords] = useState('');

  // Sanitize HTML content for preview to prevent XSS attacks
  const sanitizedContent = useMemo(() => {
    if (!content) return '';
    return DOMPurify.sanitize(content, {
      ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 's', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
                     'ul', 'ol', 'li', 'a', 'img', 'blockquote', 'pre', 'code', 'hr', 'table',
                     'thead', 'tbody', 'tr', 'th', 'td', 'div', 'span'],
      ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'target', 'rel'],
      ALLOW_DATA_ATTR: false,
    });
  }, [content]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
    if (session?.user && session.user.role !== 'ADMIN' && session.user.role !== 'EDITOR') {
      toast.error('記事作成権限がありません');
      router.push('/articles');
    }
  }, [session, status, router]);

  // Auto-generate slug from title
  useEffect(() => {
    if (title && !slug) {
      const autoSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]+/g, '-')
        .replace(/^-|-$/g, '');
      setSlug(autoSlug);
    }
  }, [title, slug]);

  const handleImageUpload = async (file: File) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('画像ファイルを選択してください');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('ファイルサイズは5MB以下にしてください');
      return;
    }

    setUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post('/api/upload/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        setCoverImage(response.data.image.url);
        toast.success('画像をアップロードしました');
      }
    } catch (error: any) {
      console.error('Image upload error:', error);
      toast.error(error.response?.data?.error || '画像のアップロードに失敗しました');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      if (tags.length >= 10) {
        toast.error('タグは10個までです');
        return;
      }
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const createArticleMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiClient.post('/api/articles', data);
      return response.data;
    },
    onSuccess: (data) => {
      toast.success('記事を作成しました');
      router.push(`/articles/${data.slug}`);
    },
    onError: (error: any) => {
      console.error('Create article error:', error);
      toast.error(error.response?.data?.error || '記事の作成に失敗しました');
    },
  });

  const handleSubmit = () => {
    // Validation
    if (!title.trim()) {
      toast.error('タイトルを入力してください');
      return;
    }
    if (!slug.trim()) {
      toast.error('スラッグを入力してください');
      return;
    }
    if (!content.trim()) {
      toast.error('本文を入力してください');
      return;
    }

    createArticleMutation.mutate({
      title: title.trim(),
      slug: slug.trim(),
      excerpt: excerpt.trim() || undefined,
      content: content.trim(),
      coverImage: coverImage || undefined,
      tags,
      isPublished,
      metaTitle: metaTitle.trim() || undefined,
      metaDescription: metaDescription.trim() || undefined,
      keywords: keywords.trim() || undefined,
    });
  };

  if (status === 'loading' || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <PenTool className="text-primary-500" size={32} />
            <h1 className="text-4xl font-bold">
              <span className="gradient-text">新規記事作成</span>
            </h1>
          </div>
          <div className="flex gap-3">
            <Button
              variant="ghost"
              leftIcon={<Eye size={18} />}
              onClick={() => setShowPreview(!showPreview)}
            >
              {showPreview ? '編集' : 'プレビュー'}
            </Button>
            <Button
              variant="primary"
              leftIcon={<Save size={18} />}
              onClick={handleSubmit}
              isLoading={createArticleMutation.isPending}
            >
              {isPublished ? '公開する' : '下書き保存'}
            </Button>
          </div>
        </div>

        {!showPreview ? (
          <div className="space-y-6">
            {/* Basic Info */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">基本情報</h2>

              <div className="space-y-4">
                <Input
                  label="タイトル *"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="記事のタイトル"
                />

                <div>
                  <Input
                    label="スラッグ *"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="article-slug"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    URLに使用されます（英数字とハイフン）
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    概要
                  </label>
                  <textarea
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="記事の概要（任意）"
                    rows={3}
                    className="w-full px-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none"
                  />
                </div>

                {/* Cover Image */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    カバー画像
                  </label>
                  {coverImage ? (
                    <div className="relative h-64 w-full">
                      <Image
                        src={coverImage}
                        alt="Cover"
                        fill
                        className="object-cover rounded-lg"
                      />
                      <button
                        onClick={() => setCoverImage('')}
                        className="absolute top-2 right-2 p-2 bg-red-500 rounded-full hover:bg-red-600 transition-colors z-10"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-dark-700 rounded-lg cursor-pointer hover:border-primary-500 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => e.target.files && handleImageUpload(e.target.files[0])}
                        className="hidden"
                        disabled={uploadingImage}
                      />
                      {uploadingImage ? (
                        <Loading size="sm" text="アップロード中..." />
                      ) : (
                        <>
                          <Upload className="text-gray-500 mb-2" size={32} />
                          <p className="text-sm text-gray-400">
                            クリックして画像をアップロード
                          </p>
                        </>
                      )}
                    </label>
                  )}
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    タグ
                  </label>
                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddTag();
                        }
                      }}
                      placeholder="タグを入力してEnter"
                      className="flex-1 px-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                    />
                    <Button variant="secondary" onClick={handleAddTag} size="sm">
                      追加
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <div
                        key={tag}
                        className="flex items-center gap-2 px-3 py-1 bg-primary-500/20 text-primary-400 rounded-full text-sm"
                      >
                        <span>#{tag}</span>
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="hover:text-red-400 transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Publish Status */}
                <div className="flex items-center justify-between pt-4 border-t border-dark-700">
                  <div>
                    <p className="font-medium">公開設定</p>
                    <p className="text-sm text-gray-400">
                      {isPublished ? '記事を公開します' : '下書きとして保存します'}
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>
              </div>
            </Card>

            {/* Content */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">本文 *</h2>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="記事の本文をHTMLで入力してください..."
                rows={20}
                className="w-full px-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none font-mono text-sm"
              />
              <p className="text-xs text-gray-500 mt-2">
                HTML形式で入力できます。画像や動画の埋め込みも可能です。
              </p>
            </Card>

            {/* SEO Settings */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">SEO設定</h2>

              <div className="space-y-4">
                <Input
                  label="メタタイトル"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder="SEO用のタイトル（未入力の場合は記事タイトルを使用）"
                />

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    メタディスクリプション
                  </label>
                  <textarea
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    placeholder="検索結果に表示される説明文"
                    rows={3}
                    className="w-full px-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none"
                  />
                </div>

                <Input
                  label="キーワード"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="カンマ区切りでキーワードを入力"
                />
              </div>
            </Card>
          </div>
        ) : (
          <Card className="p-8">
            <h2 className="text-3xl font-bold mb-4">{title || '（タイトル未入力）'}</h2>
            {excerpt && (
              <p className="text-gray-400 italic mb-6 p-4 bg-dark-900/50 rounded-lg border-l-4 border-primary-500">
                {excerpt}
              </p>
            )}
            {coverImage && (
              <div className="relative w-full h-96 mb-6">
                <Image
                  src={coverImage}
                  alt="Cover"
                  fill
                  className="object-cover rounded-lg"
                />
              </div>
            )}
            <div className="prose prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: sanitizedContent }} />
          </Card>
        )}
      </div>
    </div>
  );
}

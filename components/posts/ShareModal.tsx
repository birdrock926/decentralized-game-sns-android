'use client';

import { useState, useRef } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { Twitter, Link as LinkIcon, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import toast from 'react-hot-toast';
import Card from '@/components/ui/Card';
import { Star } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import Image from 'next/image';

interface ShareModalProps {
  post: {
    id: string;
    gameId: string;
    gameName: string;
    gameImage?: string;
    platform: string;
    title: string;
    content: string;
    rating?: number;
    isAnonymous?: boolean;
    anonymousName?: string | null;
    user?: {
      name?: string;
      image?: string;
    } | null;
  };
  isOpen: boolean;
  onClose: () => void;
}

export default function ShareModal({ post, isOpen, onClose }: ShareModalProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const isAnonymous = post.isAnonymous || !post.user;
  const displayName = isAnonymous
    ? (post.anonymousName || '匿名')
    : (post.user?.name || '名無し');
  const displayImage = isAnonymous ? undefined : post.user?.image;

  const handleCopyLink = () => {
    const url = `${window.location.origin}/posts/${post.id}`;
    navigator.clipboard.writeText(url);
    toast.success('リンクをコピーしました');
  };

  const handleGenerateImage = async () => {
    if (!cardRef.current) return;

    setIsGenerating(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#0f172a',
        scale: 2,
      });

      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((blob) => resolve(blob!), 'image/png');
      });

      return blob;
    } catch (error) {
      console.error('Error generating image:', error);
      toast.error('画像の生成に失敗しました');
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadImage = async () => {
    const blob = await handleGenerateImage();
    if (!blob) return;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gamestats-${post.id}.png`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('画像をダウンロードしました');
  };

  const handleShareToTwitter = async () => {
    const blob = await handleGenerateImage();
    if (!blob) return;

    // Twitter Web Intent with text
    const text = `${post.gameName}についての投稿: ${post.title}`;
    const url = `${window.location.origin}/posts/${post.id}`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;

    window.open(twitterUrl, '_blank', 'width=550,height=420');
    toast.success('Twitterで共有');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="投稿を共有" size="lg">
      <div className="space-y-6">
        {/* Preview Card */}
        <div ref={cardRef} className="p-6 bg-dark-900 rounded-lg">
          <div className="flex items-center gap-3 mb-4">
            <Avatar
              src={displayImage}
              alt={displayName}
              size="md"
            />
            <div>
              <p className="font-medium text-white">{displayName}</p>
              <p className="text-sm text-gray-400">GameStats</p>
            </div>
          </div>

          {post.gameImage && (
            <div className="relative h-48 w-full rounded-lg overflow-hidden mb-4">
              <Image
                src={post.gameImage}
                alt={post.gameName}
                fill
                className="object-cover"
              />
            </div>
          )}

          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-xl font-bold text-white">{post.title}</h3>
              {post.rating && (
                <div className="flex items-center gap-1">
                  {[...Array(post.rating)].map((_, i) => (
                    <Star key={i} size={16} className="fill-yellow-500 text-yellow-500" />
                  ))}
                </div>
              )}
            </div>
            <p className="text-gray-300 line-clamp-3">{post.content}</p>
          </div>

          <p className="text-sm text-gray-400">{post.gameName}</p>
        </div>

        {/* Share Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button
            variant="primary"
            leftIcon={<Twitter size={20} />}
            onClick={handleShareToTwitter}
            isLoading={isGenerating}
          >
            Twitter
          </Button>

          <Button
            variant="ghost"
            leftIcon={<Download size={20} />}
            onClick={handleDownloadImage}
            isLoading={isGenerating}
          >
            画像保存
          </Button>

          <Button
            variant="ghost"
            leftIcon={<LinkIcon size={20} />}
            onClick={handleCopyLink}
          >
            リンクコピー
          </Button>
        </div>
      </div>
    </Modal>
  );
}

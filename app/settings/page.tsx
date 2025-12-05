'use client';

import { useSession, signOut, signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Settings as SettingsIcon, Bell, User, Lock, Trash2, LogOut, Info, Languages, Crown, Palette, EyeOff, Plug, Unplug, Gamepad2, Link as LinkIcon } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import toast from 'react-hot-toast';
import Card from '@/components/ui/Card';
import Loading from '@/components/ui/Loading';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Link from 'next/link';
import { useTranslation, languageNames, Language } from '@/lib/i18n';

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t, lang, setLanguage } = useTranslation();
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [reviewColor, setReviewColor] = useState<string>('#6366f1');
  const [hideAds, setHideAds] = useState(false);
  const [showSteamProfile, setShowSteamProfile] = useState(false);

  const { data: profileData, isLoading: isProfileLoading } = useQuery({
    queryKey: ['user-profile', session?.user?.id],
    enabled: status === 'authenticated' && !!session?.user?.id,
    queryFn: async () => {
      const response = await apiClient.get(`/api/users/${session!.user!.id}`);
      return response.data;
    },
  });

  const { data: connectionsData, refetch: refetchConnections } = useQuery({
    queryKey: ['user-connections'],
    enabled: status === 'authenticated',
    queryFn: async () => {
      const response = await apiClient.get('/api/user/connections');
      return response.data as {
        accounts: { provider: string; providerAccountId: string }[];
        steamProfileUrl: string | null;
        showSteamProfile: boolean;
      };
    },
  });

  // Update state when profileData changes
  useEffect(() => {
    if (profileData) {
      setName(profileData.name || '');
      setBio(profileData.bio || '');
      setShowSteamProfile(Boolean(profileData.showSteamProfile && profileData.steamProfileUrl));
    }
  }, [profileData]);

  // Update state when connectionsData changes
  useEffect(() => {
    if (connectionsData) {
      setShowSteamProfile(Boolean(connectionsData.showSteamProfile && connectionsData.steamProfileUrl));
    }
  }, [connectionsData]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
    if (session?.user) {
      setName(session.user.name || '');
      setReviewColor(session.user.reviewColor || '#6366f1');
      setHideAds(session.user.hideAds || false);
    }
  }, [session, status, router]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: { name: string; bio?: string }) => {
      await apiClient.patch('/api/user/profile', data);
    },
    onSuccess: () => {
      toast.success('プロフィールを更新しました');
      queryClient.invalidateQueries({ queryKey: ['user-profile', session?.user?.id] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
    onError: () => {
      toast.error('更新に失敗しました');
    },
  });

  const updatePremiumSettingsMutation = useMutation({
    mutationFn: async (data: { reviewColor?: string; hideAds?: boolean }) => {
      await apiClient.patch('/api/user/premium-settings', data);
    },
    onSuccess: () => {
      toast.success('プレミアム設定を更新しました');
      queryClient.invalidateQueries({ queryKey: ['user'] });
      // Trigger session reload
      window.location.reload();
    },
    onError: () => {
      toast.error('更新に失敗しました');
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      await apiClient.delete('/api/user/account');
    },
    onSuccess: () => {
      toast.success('アカウントを削除しました');
      signOut({ callbackUrl: '/' });
    },
    onError: () => {
      toast.error('削除に失敗しました');
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async (provider: string) => {
      await apiClient.delete(`/api/user/connections/${provider}`);
    },
    onSuccess: () => {
      toast.success('連携を解除しました');
      refetchConnections();
      queryClient.invalidateQueries({ queryKey: ['user-profile', session?.user?.id] });
    },
    onError: () => {
      toast.error('解除に失敗しました');
    },
  });

  const toggleSteamVisibility = useMutation({
    mutationFn: async (value: boolean) => {
      await apiClient.patch('/api/user/profile', { showSteamProfile: value });
    },
    onSuccess: () => {
      toast.success('Steam表示設定を更新しました');
      refetchConnections();
      queryClient.invalidateQueries({ queryKey: ['user-profile', session?.user?.id] });
    },
    onError: () => {
      toast.error('Steamの表示設定更新に失敗しました');
    },
  });

  const connectionProviders = [
    { id: 'google', label: 'Google' },
    { id: 'discord', label: 'Discord' },
    { id: 'steam', label: 'Steam' },
    { id: 'line', label: 'LINE' },
  ];

  const isConnected = (provider: string) =>
    connectionsData?.accounts?.some((a) => a.provider === provider) ?? false;

  const handleUpdateProfile = () => {
    if (!name.trim()) {
      toast.error('名前を入力してください');
      return;
    }
    updateProfileMutation.mutate({ name: name.trim(), bio: bio.trim() || undefined });
  };

  const handleUpdateReviewColor = () => {
    updatePremiumSettingsMutation.mutate({ reviewColor });
  };

  const handleToggleHideAds = (value: boolean) => {
    setHideAds(value);
    updatePremiumSettingsMutation.mutate({ hideAds: value });
  };

  const handleDeleteAccount = () => {
    if (confirm('本当にアカウントを削除しますか？この操作は取り消せません。')) {
      if (confirm('すべてのデータが完全に削除されます。本当によろしいですか？')) {
        deleteAccountMutation.mutate();
      }
    }
  };

  // ローディング状態を表示
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <SettingsIcon className="text-primary-500" size={32} />
          <h1 className="text-4xl font-bold">
            <span className="gradient-text">{t('settings.title')}</span>
          </h1>
        </div>

        <div className="space-y-6">
          {/* プロフィール設定 */}
          {session && (
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <User className="text-primary-500" size={24} />
                <h2 className="text-2xl font-bold">{t('settings.profile')}</h2>
              </div>

              <div className="space-y-4">
                <Input
                  label={t('settings.displayName')}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('settings.displayName')}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    {t('settings.profileBio') ?? 'プロフィール文'}
                  </label>
                  <textarea
                    rows={4}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="自己紹介やプレイしているゲームを書きましょう"
                    className="w-full px-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    {t('settings.email')}
                  </label>
                  <p className="text-gray-400">{session.user.email}</p>
                </div>

                <Button
                  variant="primary"
                  onClick={handleUpdateProfile}
                  isLoading={updateProfileMutation.isPending}
                >
                  {t('settings.updateProfile')}
                </Button>
              </div>
            </Card>
          )}

          {/* アカウント連携 */}
          {session && (
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Plug className="text-green-400" size={24} />
                <h2 className="text-2xl font-bold">アカウント連携</h2>
              </div>
              <p className="text-sm text-gray-400 mb-4">
                ログイン中のまま「連携する」を押すと現在のアカウントに紐付きます。
              </p>
              <div className="space-y-3">
                {connectionProviders.map((provider) => {
                  const connected = isConnected(provider.id);
                  return (
                    <div
                      key={provider.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-dark-800/50 border border-dark-700"
                    >
                      <div className="flex items-center gap-3">
                        <Gamepad2 size={18} className="text-primary-400" />
                        <div>
                          <p className="font-medium">{provider.label}</p>
                          <p className="text-xs text-gray-500">
                            {connected ? '連携済み' : '未連携'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {provider.id === 'steam' && connected && (
                          <label className="relative inline-flex items-center cursor-pointer mr-2">
                            <input
                              type="checkbox"
                              checked={showSteamProfile}
                              onChange={(e) => {
                                setShowSteamProfile(e.target.checked);
                                toggleSteamVisibility.mutate(e.target.checked);
                              }}
                              disabled={toggleSteamVisibility.isPending}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                            <span className="text-xs text-gray-400 ml-2">Steam表示</span>
                          </label>
                        )}
                        {connected ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            leftIcon={<Unplug size={16} />}
                            onClick={() => disconnectMutation.mutate(provider.id)}
                            isLoading={disconnectMutation.isPending}
                          >
                            連携解除
                          </Button>
                        ) : (
                          <Button
                            variant="primary"
                            size="sm"
                            leftIcon={<Plug size={16} />}
                            onClick={() => signIn(provider.id, { callbackUrl: '/settings' })}
                          >
                            連携する
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {/* プレミアム設定 */}
          {session && (
            <Card className="p-6 border-yellow-500/30">
            <div className="flex items-center gap-2 mb-4">
              <Crown className="text-yellow-500" size={24} />
              <h2 className="text-2xl font-bold">プレミアム設定</h2>
            </div>

            {session.user.isPremium ? (
              <div className="space-y-4">
                {/* Premium Status */}
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Crown className="text-yellow-500" size={20} />
                    <p className="font-bold text-yellow-500">プレミアム会員</p>
                  </div>
                  {session.user.premiumUntil && (
                    <p className="text-sm text-gray-400">
                      有効期限: {new Date(session.user.premiumUntil).toLocaleDateString('ja-JP')}
                    </p>
                  )}
                </div>

                {/* Review Color Picker */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                    <Palette size={16} />
                    レビューカラー
                  </label>
                  <p className="text-xs text-gray-400 mb-3">
                    あなたの投稿に表示される色をカスタマイズできます
                  </p>
                  <div className="flex gap-3 items-center">
                    <input
                      type="color"
                      value={reviewColor}
                      onChange={(e) => setReviewColor(e.target.value)}
                      className="w-20 h-10 rounded cursor-pointer"
                    />
                    <div
                      className="flex-1 h-10 rounded-lg border-2 border-dark-700"
                      style={{ backgroundColor: reviewColor }}
                    />
                    <Button
                      variant="primary"
                      onClick={handleUpdateReviewColor}
                      isLoading={updatePremiumSettingsMutation.isPending}
                      size="sm"
                    >
                      保存
                    </Button>
                  </div>
                </div>

                {/* Hide Ads Toggle */}
                <div className="flex items-center justify-between pt-4 border-t border-dark-700">
                  <div>
                    <div className="flex items-center gap-2">
                      <EyeOff size={18} />
                      <p className="font-medium">広告非表示</p>
                    </div>
                    <p className="text-sm text-gray-400">すべての広告を非表示にします</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hideAds}
                      onChange={(e) => handleToggleHideAds(e.target.checked)}
                      disabled={updatePremiumSettingsMutation.isPending}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-yellow-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-600"></div>
                  </label>
                </div>

                {/* Premium Features List */}
                <div className="pt-4 border-t border-dark-700">
                  <p className="text-sm font-medium mb-2">プレミアム特典</p>
                  <ul className="space-y-1 text-sm text-gray-400">
                    <li>✓ ウィッシュリスト機能</li>
                    <li>✓ レビュー優先表示</li>
                    <li>✓ カスタムレビューカラー</li>
                    <li>✓ 広告非表示</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Crown className="mx-auto text-gray-500 mb-4" size={48} />
                <p className="text-gray-400 mb-6">
                  プレミアムプランでさらに多くの機能をご利用いただけます
                </p>
                <ul className="space-y-2 text-sm text-gray-400 mb-6 text-left max-w-md mx-auto">
                  <li>✓ ウィッシュリスト機能</li>
                  <li>✓ レビュー優先表示</li>
                  <li>✓ カスタムレビューカラー</li>
                  <li>✓ 広告非表示</li>
                  <li>✓ モデレーション機能（MODERATOR権限が必要）</li>
                </ul>
                <div className="p-4 bg-dark-800 rounded-lg border border-dark-700">
                  <p className="text-gray-500 text-sm">
                    プレミアム機能は現在開発中です。<br />
                    今後のアップデートをお楽しみに！
                  </p>
                </div>
              </div>
            )}
          </Card>
          )}

          {/* 言語設定 */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Languages className="text-primary-500" size={24} />
              <h2 className="text-2xl font-bold">{t('settings.language')}</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  {t('settings.languageDesc')}
                </label>
                <select
                  value={lang}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="w-full px-4 py-2.5 bg-dark-800/50 border border-dark-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                >
                  {Object.entries(languageNames).map(([code, name]) => (
                    <option key={code} value={code}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          {/* 通知設定 */}
          {session && (
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Bell className="text-accent-500" size={24} />
                <h2 className="text-2xl font-bold">{t('settings.notifications')}</h2>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t('settings.likeNotifications')}</p>
                    <p className="text-sm text-gray-400">{t('settings.likeNotificationsDesc')}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationsEnabled}
                      onChange={(e) => setNotificationsEnabled(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t('settings.systemNotifications')}</p>
                    <p className="text-sm text-gray-400">{t('settings.systemNotificationsDesc')}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={true}
                      disabled
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>
              </div>
            </Card>
          )}

          {/* プライバシーとセキュリティ */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Lock className="text-yellow-500" size={24} />
              <h2 className="text-2xl font-bold">{t('settings.privacy')}</h2>
            </div>

            <div className="space-y-3">
              <Link href="/privacy">
                <div className="p-3 rounded-lg hover:bg-dark-700/50 transition-colors cursor-pointer">
                  <p className="font-medium">{t('settings.privacyPolicy')}</p>
                  <p className="text-sm text-gray-400">{t('settings.privacyPolicyDesc')}</p>
                </div>
              </Link>

              <Link href="/terms">
                <div className="p-3 rounded-lg hover:bg-dark-700/50 transition-colors cursor-pointer">
                  <p className="font-medium">{t('settings.termsOfService')}</p>
                  <p className="text-sm text-gray-400">{t('settings.termsOfServiceDesc')}</p>
                </div>
              </Link>
            </div>
          </Card>

          {/* サポート */}
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Info className="text-blue-500" size={24} />
              <h2 className="text-2xl font-bold">{t('settings.support')}</h2>
            </div>

            <div className="space-y-3">
              <Link href="/about">
                <div className="p-3 rounded-lg hover:bg-dark-700/50 transition-colors cursor-pointer">
                  <p className="font-medium">{t('settings.about')}</p>
                  <p className="text-sm text-gray-400">{t('settings.aboutDesc')}</p>
                </div>
              </Link>

              <Link href="/contact">
                <div className="p-3 rounded-lg hover:bg-dark-700/50 transition-colors cursor-pointer">
                  <p className="font-medium">{t('settings.contact')}</p>
                  <p className="text-sm text-gray-400">{t('settings.contactDesc')}</p>
                </div>
              </Link>
            </div>
          </Card>

          {/* 危険なアクション */}
          {session && (
            <Card className="p-6 border-red-500/50">
              <div className="flex items-center gap-2 mb-4">
                <Trash2 className="text-red-500" size={24} />
                <h2 className="text-2xl font-bold text-red-500">{t('settings.dangerZone')}</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <Button
                    variant="ghost"
                    leftIcon={<LogOut size={20} />}
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="w-full"
                  >
                    {t('settings.logout')}
                  </Button>
                </div>

                <div>
                  <p className="text-sm text-gray-400 mb-2">
                    {t('settings.deleteAccountDesc')}
                  </p>
                  <Button
                    variant="danger"
                    leftIcon={<Trash2 size={20} />}
                    onClick={handleDeleteAccount}
                    isLoading={deleteAccountMutation.isPending}
                    className="w-full"
                  >
                    {t('settings.deleteAccount')}
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

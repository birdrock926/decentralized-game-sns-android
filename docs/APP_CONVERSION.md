# モバイルアプリ化手順 - GameStats Social App

## 📱 概要

このドキュメントでは、Next.jsで構築されたGameStats Social Appをモバイルアプリ（iOS/Android）に変換する手順を説明します。

## 🎯 アプローチの選択

### Option 1: React Native (推奨)
**メリット**:
- ネイティブパフォーマンス
- 豊富なライブラリエコシステム
- React開発者にとって学習コストが低い
- Expo使用で開発効率向上

**デメリット**:
- コードのリライトが必要
- Next.js特有の機能（SSR等）が使えない

### Option 2: Capacitor (最速)
**メリット**:
- 既存コードの再利用率が高い
- Web技術をそのまま使用
- プラグインでネイティブ機能にアクセス可能

**デメリット**:
- パフォーマンスがReact Nativeより劣る
- ネイティブUIの制限

### Option 3: PWA (Progressive Web App)
**メリット**:
- コード変更最小
- クロスプラットフォーム
- 配信が容易（ストア不要）

**デメリット**:
- ネイティブ機能が限定的
- プッシュ通知の制限（iOS）
- オフライン対応が限定的

---

## 📋 推奨: React Native + Expo による実装

### Phase 1: プロジェクトセットアップ

#### 1.1 Expo CLI インストール
```bash
npm install -g expo-cli

# 新規Expoプロジェクト作成
npx create-expo-app gamestats-mobile
cd gamestats-mobile

# TypeScript設定
npx expo install typescript @types/react @types/react-native
```

#### 1.2 必要な依存関係インストール
```bash
# ナビゲーション
npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context

# 認証
npm install @react-native-async-storage/async-storage
npm install react-native-webview

# UI
npm install react-native-reanimated
npm install react-native-gesture-handler
npx expo install expo-linear-gradient
npx expo install expo-image

# データフェッチング
npm install @tanstack/react-query
npm install axios

# アイコン（Expo標準）
# @expo/vector-icons は既に含まれています

# 日付処理
npm install date-fns

# フォーム
npm install react-hook-form
```

### Phase 2: アーキテクチャ設計

#### 2.1 ディレクトリ構造
```
gamestats-mobile/
├── app/                    # Expo Router (推奨)
│   ├── (auth)/
│   │   ├── login.tsx
│   │   └── register.tsx
│   ├── (tabs)/
│   │   ├── index.tsx       # ホーム
│   │   ├── games.tsx       # ゲーム一覧
│   │   ├── posts.tsx       # 投稿
│   │   ├── articles.tsx    # 記事
│   │   └── profile.tsx     # プロフィール
│   ├── games/[id].tsx      # ゲーム詳細
│   ├── posts/[id].tsx      # 投稿詳細
│   └── articles/[slug].tsx # 記事詳細
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   └── Loading.tsx
│   ├── games/
│   │   ├── GameCard.tsx
│   │   └── GameDetail.tsx
│   └── posts/
│       └── PostCard.tsx
├── lib/
│   ├── api.ts              # API クライアント
│   ├── auth.ts             # 認証ロジック
│   └── storage.ts          # ローカルストレージ
├── hooks/
│   ├── useAuth.ts
│   ├── useGames.ts
│   └── usePosts.ts
├── types/
│   └── index.ts
└── constants/
    ├── Colors.ts
    └── API.ts
```

#### 2.2 Expo Router設定
```typescript
// app/_layout.tsx
import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/lib/auth';

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="games/[id]" options={{ title: 'ゲーム詳細' }} />
        </Stack>
      </AuthProvider>
    </QueryClientProvider>
  );
}
```

### Phase 3: APIクライアント実装

#### 3.1 API基本設定
```typescript
// lib/api.ts
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '@/constants/API';

const api = axios.create({
  baseURL: API_BASE_URL, // 環境変数から取得
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// リクエストインターセプター（認証トークン追加）
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// レスポンスインターセプター（エラーハンドリング）
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // トークン期限切れ -> ログアウト
      await AsyncStorage.removeItem('auth_token');
      // ログイン画面へリダイレクト
    }
    return Promise.reject(error);
  }
);

export default api;
```

#### 3.2 API関数
```typescript
// lib/api/games.ts
import api from '../api';

export const gamesApi = {
  getGames: async (platform: string, page: number = 1) => {
    const { data } = await api.get(`/games/${platform}`, { params: { page } });
    return data;
  },

  getGameDetail: async (platform: string, id: string) => {
    const { data } = await api.get(`/games/${platform}/${id}`);
    return data;
  },

  searchGames: async (query: string) => {
    const { data } = await api.get('/games/search', { params: { q: query } });
    return data;
  },
};

// lib/api/posts.ts
export const postsApi = {
  getPosts: async (filters?: { gameId?: string; userId?: string }) => {
    const { data } = await api.get('/posts', { params: filters });
    return data;
  },

  createPost: async (post: CreatePostData) => {
    const { data } = await api.post('/posts', post);
    return data;
  },

  likePost: async (postId: string) => {
    const { data } = await api.post(`/posts/${postId}/like`);
    return data;
  },
};
```

### Phase 4: 認証実装

#### 4.1 OAuth認証（Web View使用）
```typescript
// lib/auth.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';

interface AuthContextType {
  user: User | null;
  login: (provider: 'google' | 'twitter') => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      if (token) {
        const response = await api.get('/api/auth/me');
        setUser(response.data);
      }
    } catch (error) {
      console.error('Load user error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (provider: 'google' | 'twitter') => {
    try {
      const redirectUrl = makeRedirectUri({
        scheme: 'gamestats',
        path: 'auth/callback',
      });

      const authUrl = `${API_BASE_URL}/api/auth/${provider}?redirect=${redirectUrl}`;

      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);

      if (result.type === 'success') {
        const url = new URL(result.url);
        const token = url.searchParams.get('token');

        if (token) {
          await AsyncStorage.setItem('auth_token', token);
          await loadUser();
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('auth_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
```

### Phase 5: UIコンポーネント移行

#### 5.1 ボタンコンポーネント
```typescript
// components/ui/Button.tsx
import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface ButtonProps {
  children: React.ReactNode;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  isLoading?: boolean;
  disabled?: boolean;
}

export default function Button({
  children,
  onPress,
  variant = 'primary',
  isLoading = false,
  disabled = false,
}: ButtonProps) {
  const colors = {
    primary: ['#6366f1', '#4f46e5'],
    secondary: ['#ec4899', '#db2777'],
    danger: ['#ef4444', '#dc2626'],
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || isLoading}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={colors[variant]}
        style={[styles.button, disabled && styles.disabled]}
      >
        {isLoading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.text}>{children}</Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.5,
  },
});
```

#### 5.2 カードコンポーネント
```typescript
// components/ui/Card.tsx
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export default function Card({ children, style }: CardProps) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(51, 65, 85, 0.5)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
```

### Phase 6: 画面実装例

#### 6.1 ゲーム一覧画面
```typescript
// app/(tabs)/games.tsx
import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { gamesApi } from '@/lib/api/games';
import GameCard from '@/components/games/GameCard';
import Loading from '@/components/ui/Loading';

export default function GamesScreen() {
  const { data: games, isLoading } = useQuery({
    queryKey: ['games', 'steam'],
    queryFn: () => gamesApi.getGames('steam', 1),
  });

  if (isLoading) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={games}
        renderItem={({ item }) => <GameCard game={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  list: {
    padding: 16,
    gap: 16,
  },
});
```

#### 6.2 ゲームカード
```typescript
// components/games/GameCard.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import Card from '../ui/Card';

interface GameCardProps {
  game: {
    id: string;
    name: string;
    image: string;
    platform: string;
    price?: string;
  };
}

export default function GameCard({ game }: GameCardProps) {
  const router = useRouter();

  return (
    <TouchableOpacity
      onPress={() => router.push(`/games/${game.id}`)}
      activeOpacity={0.8}
    >
      <Card>
        <Image
          source={{ uri: game.image }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>
            {game.name}
          </Text>
          {game.price && <Text style={styles.price}>{game.price}</Text>}
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    marginBottom: 12,
  },
  content: {
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  price: {
    fontSize: 16,
    color: '#10b981',
    fontWeight: '600',
  },
});
```

### Phase 7: プッシュ通知

#### 7.1 Expo Notifications
```bash
npx expo install expo-notifications expo-device expo-constants
```

```typescript
// lib/notifications.ts
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import api from './api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function registerForPushNotificationsAsync() {
  let token;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      alert('プッシュ通知の許可が必要です');
      return;
    }

    token = (await Notifications.getExpoPushTokenAsync()).data;

    // サーバーにトークン送信
    await api.post('/api/notifications/register', { token });
  }

  return token;
}
```

### Phase 8: オフライン対応

#### 8.1 React Query Persistence
```typescript
// lib/queryClient.ts
import { QueryClient } from '@tanstack/react-query';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      cacheTime: 1000 * 60 * 60 * 24, // 24 hours
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

export const persister = createAsyncStoragePersister({
  storage: AsyncStorage,
});
```

```typescript
// app/_layout.tsx
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { queryClient, persister } from '@/lib/queryClient';

export default function RootLayout() {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister }}
    >
      {/* ... */}
    </PersistQueryClientProvider>
  );
}
```

### Phase 9: ビルドと配信

#### 9.1 EAS Build設定
```bash
# EAS CLI インストール
npm install -g eas-cli

# EAS ログイン
eas login

# プロジェクト設定
eas build:configure
```

#### 9.2 app.json 設定
```json
{
  "expo": {
    "name": "GameStats",
    "slug": "gamestats",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "dark",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#0f172a"
    },
    "assetBundlePatterns": ["**/*"],
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.gamestats.app"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#0f172a"
      },
      "package": "com.gamestats.app"
    },
    "web": {
      "favicon": "./assets/favicon.png"
    },
    "plugins": [
      "expo-router",
      [
        "expo-notifications",
        {
          "icon": "./assets/notification-icon.png",
          "color": "#6366f1"
        }
      ]
    ],
    "extra": {
      "eas": {
        "projectId": "your-project-id"
      }
    }
  }
}
```

#### 9.3 ビルドコマンド
```bash
# 開発ビルド
eas build --platform android --profile development
eas build --platform ios --profile development

# プロダクションビルド
eas build --platform android --profile production
eas build --platform ios --profile production

# 自動送信
eas submit --platform android
eas submit --platform ios
```

### Phase 10: テスト

#### 10.1 Jest設定
```bash
npm install --save-dev jest @testing-library/react-native @testing-library/jest-native
```

```javascript
// jest.config.js
module.exports = {
  preset: 'jest-expo',
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)',
  ],
  setupFilesAfterEnv: ['@testing-library/jest-native/extend-expect'],
};
```

## 🚀 代替アプローチ: Capacitor

### Capacitor の利点
- 既存のNext.jsコードをほぼそのまま使用可能
- Webアプリとモバイルアプリで同じコードベース
- 実装速度が最も速い

### 実装手順

#### 1. Capacitor インストール
```bash
npm install @capacitor/core @capacitor/cli
npx cap init

# プラットフォーム追加
npm install @capacitor/ios @capacitor/android
npx cap add ios
npx cap add android
```

#### 2. Next.js静的エクスポート設定
```javascript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

module.exports = nextConfig;
```

#### 3. ビルドとシンク
```bash
# Next.jsビルド
npm run build

# Capacitorにシンク
npx cap sync

# iOS開発
npx cap open ios

# Android開発
npx cap open android
```

#### 4. ネイティブ機能追加
```bash
# プッシュ通知
npm install @capacitor/push-notifications

# カメラ
npm install @capacitor/camera

# ストレージ
npm install @capacitor/storage
```

```typescript
// lib/capacitor-plugins.ts
import { PushNotifications } from '@capacitor/push-notifications';
import { Camera } from '@capacitor/camera';

export async function registerNotifications() {
  await PushNotifications.requestPermissions();
  await PushNotifications.register();

  PushNotifications.addListener('registration', (token) => {
    console.log('Push token:', token.value);
  });
}

export async function takePicture() {
  const image = await Camera.getPhoto({
    quality: 90,
    allowEditing: true,
    resultType: 'uri',
  });

  return image.webPath;
}
```

## 📊 アプローチ比較

| 項目 | React Native | Capacitor | PWA |
|------|--------------|-----------|-----|
| 開発速度 | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| パフォーマンス | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ |
| ネイティブ機能 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐ |
| コード再利用 | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| 学習コスト | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| アプリサイズ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |

## 🎯 推奨決定フロー

```
プロジェクト要件
    │
    ├─ 高パフォーマンスが必須？
    │   └─ YES → React Native
    │
    ├─ 最速でリリースしたい？
    │   └─ YES → Capacitor
    │
    ├─ ストア配信が不要？
    │   └─ YES → PWA
    │
    └─ バランス重視？
        └─ React Native (Expo)
```

## 📝 まとめ

- **React Native**: 本格的なモバイルアプリ、長期プロジェクト向け
- **Capacitor**: 既存コード活用、短期リリース向け
- **PWA**: 配信コスト削減、クイックプロトタイプ向け

このプロジェクトでは、**React Native + Expo** が最もバランスが良く推奨されます。

---

**作成日**: 2025-11-06
**対象バージョン**: Next.js 14, React Native 0.73, Expo SDK 50

import axios from 'axios';

/**
 * API client for making requests to the backend
 *
 * 使用例:
 * - Cloudflare Pages: NEXT_PUBLIC_API_URL="https://yourdomain.com" (自宅サーバー)
 * - Capacitor Android: NEXT_PUBLIC_API_URL="" (同じオリジン)
 * - ローカル開発: NEXT_PUBLIC_API_URL="" (同じオリジン)
 */

// API URLを取得
export const getApiUrl = () => {
  if (typeof window === 'undefined') {
    // サーバーサイド
    return process.env.NEXTAUTH_URL || 'http://localhost:3000';
  }

  // クライアントサイド
  return process.env.NEXT_PUBLIC_API_URL || '';
};

// Axios インスタンスを作成
export const apiClient = axios.create({
  baseURL: getApiUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Cookie を含める（認証用）
});

// レスポンスインターセプター（エラーハンドリング）
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // 未認証エラー
      console.error('Unauthorized access - redirecting to login');
    }
    return Promise.reject(error);
  }
);

export default apiClient;

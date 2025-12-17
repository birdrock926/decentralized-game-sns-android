import axios from 'axios';
import { CapacitorHttp, HttpResponse } from '@capacitor/core';
import { isNative } from './platform';

/**
 * API client for making requests to the backend
 *
 * 使用例:
 * - Web: NEXT_PUBLIC_API_URL="" (同じオリジン) または "https://yourdomain.com"
 * - Android/iOS: NEXT_PUBLIC_API_URL="https://yourdomain.com" (Cloudflare Tunnel経由の自宅サーバー)
 * - ローカル開発: NEXT_PUBLIC_API_URL="" (同じオリジン)
 */

// API URLを取得
export const getApiUrl = () => {
  if (typeof window === 'undefined') {
    // サーバーサイド
    return process.env.NEXTAUTH_URL || 'http://localhost:3000';
  }

  // クライアントサイド
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';

  // ネイティブプラットフォームでは、空文字列の場合はエラー
  if (isNative() && !apiUrl) {
    console.error('NEXT_PUBLIC_API_URL is not set for native platform');
  }

  return apiUrl;
};

// CapacitorHttp用のヘルパー関数
const capacitorRequest = async (
  method: string,
  url: string,
  data?: any,
  headers?: Record<string, string>
): Promise<{ data: any; status: number }> => {
  try {
    const apiUrl = getApiUrl();
    const fullUrl = url.startsWith('http') ? url : `${apiUrl}${url}`;

    const options: any = {
      url: fullUrl,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      // CapacitorHttpはCookieを自動的に処理
    };

    if (data) {
      options.data = data;
    }

    let response: HttpResponse;

    switch (method.toUpperCase()) {
      case 'GET':
        response = await CapacitorHttp.get(options);
        break;
      case 'POST':
        response = await CapacitorHttp.post(options);
        break;
      case 'PUT':
        response = await CapacitorHttp.put(options);
        break;
      case 'PATCH':
        response = await CapacitorHttp.patch(options);
        break;
      case 'DELETE':
        response = await CapacitorHttp.delete(options);
        break;
      default:
        throw new Error(`Unsupported method: ${method}`);
    }

    // CapacitorHttpのレスポンスをaxios風に変換
    if (response.status >= 400) {
      const error: any = new Error(`HTTP ${response.status}`);
      error.response = {
        status: response.status,
        data: response.data,
      };
      throw error;
    }

    return {
      data: response.data,
      status: response.status,
    };
  } catch (error: any) {
    if (error.response?.status === 401) {
      console.error('Unauthorized access');
    }
    throw error;
  }
};

// 統合APIクライアント
export const apiClient = {
  async get(url: string, config?: any) {
    if (isNative()) {
      return capacitorRequest('GET', url, undefined, config?.headers);
    }
    const response = await axios.get(url, {
      baseURL: getApiUrl(),
      withCredentials: true,
      ...config,
    });
    return response;
  },

  async post(url: string, data?: any, config?: any) {
    if (isNative()) {
      return capacitorRequest('POST', url, data, config?.headers);
    }
    try {
      const response = await axios.post(url, data, {
        baseURL: getApiUrl(),
        withCredentials: true,
        ...config,
      });
      return response;
    } catch (error: any) {
      // ネットワークエラーの詳細ログ
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        console.error(`[API Client] Network error on POST ${url}:`, {
          message: error.message,
          code: error.code,
          apiUrl: getApiUrl(),
        });
      }
      throw error;
    }
  },

  async put(url: string, data?: any, config?: any) {
    if (isNative()) {
      return capacitorRequest('PUT', url, data, config?.headers);
    }
    const response = await axios.put(url, data, {
      baseURL: getApiUrl(),
      withCredentials: true,
      ...config,
    });
    return response;
  },

  async patch(url: string, data?: any, config?: any) {
    if (isNative()) {
      return capacitorRequest('PATCH', url, data, config?.headers);
    }
    const response = await axios.patch(url, data, {
      baseURL: getApiUrl(),
      withCredentials: true,
      ...config,
    });
    return response;
  },

  async delete(url: string, config?: any) {
    if (isNative()) {
      return capacitorRequest('DELETE', url, undefined, config?.headers);
    }
    const response = await axios.delete(url, {
      baseURL: getApiUrl(),
      withCredentials: true,
      ...config,
    });
    return response;
  },
};

export default apiClient;

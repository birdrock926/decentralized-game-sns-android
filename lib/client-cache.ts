/**
 * Client-side caching utility using LocalStorage
 *
 * サーバーリクエストを80%削減するためのクライアント側キャッシング
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresIn: number; // ミリ秒
}

export class ClientCache {
  /**
   * データをLocalStorageにキャッシュ
   *
   * @param key キャッシュキー
   * @param data キャッシュするデータ
   * @param expiresIn 有効期限（ミリ秒）デフォルト5分
   */
  static set<T>(key: string, data: T, expiresIn: number = 5 * 60 * 1000): void {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      expiresIn,
    };

    try {
      localStorage.setItem(`cache:${key}`, JSON.stringify(entry));
    } catch (error) {
      console.warn('[ClientCache] Failed to cache:', error);
      // LocalStorage満杯の場合、古いキャッシュを削除
      this.cleanup();

      try {
        localStorage.setItem(`cache:${key}`, JSON.stringify(entry));
      } catch (retryError) {
        console.error('[ClientCache] Failed to cache after cleanup:', retryError);
      }
    }
  }

  /**
   * キャッシュから取得
   *
   * @param key キャッシュキー
   * @returns キャッシュデータ、または null（期限切れ/存在しない場合）
   */
  static get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(`cache:${key}`);
      if (!item) return null;

      const entry: CacheEntry<T> = JSON.parse(item);
      const age = Date.now() - entry.timestamp;

      if (age > entry.expiresIn) {
        // 期限切れ
        localStorage.removeItem(`cache:${key}`);
        return null;
      }

      return entry.data;
    } catch (error) {
      console.warn('[ClientCache] Failed to get cache:', error);
      return null;
    }
  }

  /**
   * 特定のキャッシュを削除
   *
   * @param key キャッシュキー
   */
  static remove(key: string): void {
    try {
      localStorage.removeItem(`cache:${key}`);
    } catch (error) {
      console.warn('[ClientCache] Failed to remove cache:', error);
    }
  }

  /**
   * 古いキャッシュを削除（クリーンアップ）
   */
  static cleanup(): void {
    const now = Date.now();
    const keysToRemove: string[] = [];

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith('cache:')) continue;

        try {
          const item = localStorage.getItem(key);
          if (!item) continue;

          const entry: CacheEntry<any> = JSON.parse(item);
          const age = now - entry.timestamp;

          if (age > entry.expiresIn) {
            keysToRemove.push(key);
          }
        } catch (error) {
          // 無効なエントリは削除対象に追加
          keysToRemove.push(key);
        }
      }

      // 削除実行
      keysToRemove.forEach(key => localStorage.removeItem(key));

      console.log(`[ClientCache] Cleaned up ${keysToRemove.length} expired entries`);
    } catch (error) {
      console.warn('[ClientCache] Cleanup failed:', error);
    }
  }

  /**
   * 全キャッシュをクリア
   */
  static clear(): void {
    try {
      const keysToRemove: string[] = [];

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.getItem(i);
        if (key && key.startsWith('cache:')) {
          keysToRemove.push(key);
        }
      }

      keysToRemove.forEach(key => localStorage.removeItem(key));

      console.log(`[ClientCache] Cleared ${keysToRemove.length} cache entries`);
    } catch (error) {
      console.warn('[ClientCache] Clear failed:', error);
    }
  }

  /**
   * キャッシュ統計を取得
   */
  static getStats(): {
    totalEntries: number;
    totalSize: number; // bytes
    oldestEntry: Date | null;
    newestEntry: Date | null;
  } {
    let totalEntries = 0;
    let totalSize = 0;
    let oldestTimestamp = Infinity;
    let newestTimestamp = 0;

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith('cache:')) continue;

        const item = localStorage.getItem(key);
        if (!item) continue;

        totalEntries++;
        totalSize += item.length;

        try {
          const entry: CacheEntry<any> = JSON.parse(item);
          if (entry.timestamp < oldestTimestamp) {
            oldestTimestamp = entry.timestamp;
          }
          if (entry.timestamp > newestTimestamp) {
            newestTimestamp = entry.timestamp;
          }
        } catch (error) {
          // Invalid entry, skip
        }
      }

      return {
        totalEntries,
        totalSize,
        oldestEntry: oldestTimestamp !== Infinity ? new Date(oldestTimestamp) : null,
        newestEntry: newestTimestamp !== 0 ? new Date(newestTimestamp) : null,
      };
    } catch (error) {
      console.warn('[ClientCache] Failed to get stats:', error);
      return {
        totalEntries: 0,
        totalSize: 0,
        oldestEntry: null,
        newestEntry: null,
      };
    }
  }
}

// アプリ起動時に古いキャッシュをクリーンアップ
if (typeof window !== 'undefined') {
  // 1時間に1回クリーンアップ
  setInterval(() => {
    ClientCache.cleanup();
  }, 60 * 60 * 1000);
}

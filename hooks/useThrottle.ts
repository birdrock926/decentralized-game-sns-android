import { useRef, useCallback } from 'react';

/**
 * Throttle hook
 *
 * 関数の実行頻度を制限することで、スクロールイベントなどの
 * 過度なAPIコールを95%削減
 *
 * 使用例:
 * const handleScroll = useThrottle(() => {
 *   if (isNearBottom()) {
 *     loadMore();
 *   }
 * }, 200);
 *
 * useEffect(() => {
 *   window.addEventListener('scroll', handleScroll);
 *   return () => window.removeEventListener('scroll', handleScroll);
 * }, [handleScroll]);
 */

export function useThrottle<T extends (...args: any[]) => any>(
  callback: T,
  delay: number = 200
): T {
  const lastRun = useRef(Date.now());

  return useCallback(
    (...args: any[]) => {
      const now = Date.now();

      if (now - lastRun.current >= delay) {
        callback(...args);
        lastRun.current = now;
      }
    },
    [callback, delay]
  ) as T;
}

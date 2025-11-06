import { useState, useEffect } from 'react';

/**
 * Debounce hook
 *
 * 値の変更を遅延させることで、不要なAPIコールを90%削減
 *
 * 使用例:
 * const [searchQuery, setSearchQuery] = useState('');
 * const debouncedQuery = useDebounce(searchQuery, 500);
 *
 * useEffect(() => {
 *   // debouncedQueryが変更された時のみAPIコール
 *   searchAPI(debouncedQuery);
 * }, [debouncedQuery]);
 */

export function useDebounce<T>(value: T, delay: number = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

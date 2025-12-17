import { QueryClient } from '@tanstack/react-query';

/**
 * Configured QueryClient for offline support and better error handling
 *
 * Features:
 * - Automatic retry with exponential backoff
 * - Longer cache times for offline support
 * - Network-aware retries (don't retry when offline)
 * - Stale data handling
 */

/**
 * Check if error is a network error
 */
function isNetworkError(error: any): boolean {
  return (
    !window.navigator.onLine ||
    error?.message?.includes('fetch') ||
    error?.message?.includes('network') ||
    error?.code === 'ECONNREFUSED' ||
    error?.code === 'ENOTFOUND'
  );
}

/**
 * Create QueryClient with offline-aware configuration
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Retry configuration
        retry: (failureCount, error) => {
          // Don't retry if offline
          if (isNetworkError(error)) {
            return false;
          }

          // Retry up to 3 times for other errors
          return failureCount < 3;
        },

        // Exponential backoff for retries
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),

        // Cache configuration for offline support
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 30 * 60 * 1000, // 30 minutes (garbage collection time)

        // Refetch configuration
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        refetchOnMount: true,

        // Network mode
        networkMode: 'online', // Only fetch when online
      },

      mutations: {
        // Don't retry mutations by default
        retry: false,

        // Network mode for mutations
        networkMode: 'online',

        // Error handling
        onError: (error: any) => {
          if (isNetworkError(error)) {
            console.warn('Mutation failed due to network error:', error);
          } else {
            console.error('Mutation error:', error);
          }
        },
      },
    },
  });
}

/**
 * Setup listeners for network status changes
 */
export function setupNetworkListeners(queryClient: QueryClient) {
  // Refetch all queries when coming back online
  window.addEventListener('online', () => {
    console.log('Network: Back online, refetching queries...');
    queryClient.refetchQueries({
      type: 'active',
    });
  });

  // Pause queries when going offline
  window.addEventListener('offline', () => {
    console.log('Network: Offline, queries paused');
  });

  // Custom event for manual refetch trigger
  window.addEventListener('app:back-online', () => {
    console.log('App: Triggering manual refetch');
    queryClient.invalidateQueries();
  });
}

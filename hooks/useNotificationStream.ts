import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { isNative } from '@/lib/platform';

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  relatedId?: string;
}

interface StreamMessage {
  type: 'connected' | 'notifications' | 'error';
  message?: string;
  count?: number;
  notifications?: Notification[];
}

/**
 * Hook for real-time notification streaming using Server-Sent Events (SSE)
 *
 * Usage:
 * ```typescript
 * const { notifications, unreadCount, isConnected, error } = useNotificationStream();
 *
 * useEffect(() => {
 *   if (notifications.length > 0) {
 *     // Show notification toast
 *     toast.info(`You have ${unreadCount} unread notifications`);
 *   }
 * }, [notifications, unreadCount]);
 * ```
 */
export function useNotificationStream() {
  const native = isNative();
  const { data: sessionData } = useSession();
  const session = native ? null : sessionData;
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Only connect if user is authenticated and not on native platform
    if (native || !session?.user) {
      setIsConnected(false);
      return;
    }

    let eventSource: EventSource;

    try {
      // Create EventSource connection
      eventSource = new EventSource('/api/notifications/stream');

      eventSource.onopen = () => {
        setIsConnected(true);
        setError(null);
      };

      eventSource.onmessage = (event) => {
        try {
          const data: StreamMessage = JSON.parse(event.data);

          if (data.type === 'connected') {
            setIsConnected(true);
          } else if (data.type === 'notifications') {
            setNotifications(data.notifications || []);
            setUnreadCount(data.count || 0);
          } else if (data.type === 'error') {
            setError(data.message || 'Unknown error');
          }
        } catch (err) {
          console.error('Failed to parse SSE message:', err);
        }
      };

      eventSource.onerror = (err) => {
        console.error('SSE error:', err);
        setIsConnected(false);
        setError('Connection lost. Retrying...');

        // EventSource will automatically reconnect
      };
    } catch (err) {
      console.error('Failed to create EventSource:', err);
      setError('Failed to connect to notification stream');
    }

    // Cleanup on unmount
    return () => {
      if (eventSource) {
        eventSource.close();
        setIsConnected(false);
      }
    };
  }, [session, native]);

  return {
    notifications,
    unreadCount,
    isConnected,
    error,
  };
}

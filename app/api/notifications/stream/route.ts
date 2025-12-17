import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * Server-Sent Events (SSE) endpoint for real-time notifications
 *
 * This endpoint establishes a persistent connection and sends new notifications
 * to the client as they arrive.
 *
 * Usage (Client):
 * ```typescript
 * const eventSource = new EventSource('/api/notifications/stream');
 * eventSource.onmessage = (event) => {
 *   const notifications = JSON.parse(event.data);
 *   console.log('New notifications:', notifications);
 * };
 * ```
 */
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return new Response('Unauthorized', { status: 401 });
  }

  const encoder = new TextEncoder();
  let intervalId: NodeJS.Timeout;

  const stream = new ReadableStream({
    async start(controller) {
      // Send initial connection message
      const initialData = `data: ${JSON.stringify({ type: 'connected', message: 'Connected to notification stream' })}\n\n`;
      controller.enqueue(encoder.encode(initialData));

      // Poll for new notifications every 5 seconds
      intervalId = setInterval(async () => {
        try {
          // Fetch unread notifications
          const notifications = await prisma.notification.findMany({
            where: {
              userId: session.user.id,
              isRead: false,
            },
            orderBy: {
              createdAt: 'desc',
            },
            take: 20,
          });

          // Send notifications to client
          const data = `data: ${JSON.stringify({
            type: 'notifications',
            count: notifications.length,
            notifications,
          })}\n\n`;

          controller.enqueue(encoder.encode(data));

          // Send keep-alive comment to prevent connection timeout
          controller.enqueue(encoder.encode(': keep-alive\n\n'));
        } catch (error) {
          console.error('SSE notification error:', error);
          // Send error event
          const errorData = `data: ${JSON.stringify({ type: 'error', message: 'Failed to fetch notifications' })}\n\n`;
          controller.enqueue(encoder.encode(errorData));
        }
      }, 5000); // 5 seconds

      // Handle client disconnect
      request.signal.addEventListener('abort', () => {
        clearInterval(intervalId);
        controller.close();
      });
    },

    cancel() {
      clearInterval(intervalId);
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no', // Disable buffering for nginx
    },
  });
}

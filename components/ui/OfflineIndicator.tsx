'use client';

import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { WifiOff, Wifi } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Offline indicator component
 *
 * Displays a banner when the user is offline
 * Shows a success message when connection is restored
 */
export default function OfflineIndicator() {
  const { isOnline, wasOffline } = useNetworkStatus();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          className="fixed top-0 left-0 right-0 z-50 bg-red-500 text-white py-3 px-4 text-center shadow-lg"
        >
          <div className="flex items-center justify-center gap-2">
            <WifiOff size={20} />
            <p className="font-medium">オフラインモード - インターネット接続がありません</p>
          </div>
        </motion.div>
      )}

      {isOnline && wasOffline && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{ delay: 0.2 }}
          onAnimationComplete={() => {
            // Auto-hide after 3 seconds
            setTimeout(() => {
              const element = document.getElementById('online-indicator');
              if (element) {
                element.style.display = 'none';
              }
            }, 3000);
          }}
          id="online-indicator"
          className="fixed top-0 left-0 right-0 z-50 bg-green-500 text-white py-3 px-4 text-center shadow-lg"
        >
          <div className="flex items-center justify-center gap-2">
            <Wifi size={20} />
            <p className="font-medium">オンラインに戻りました</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { getPendingOutboxCount } from '../../lib/db';

interface OfflineBannerProps {
  isOnline: boolean;
}

/**
 * OfflineBanner: Calm, non-intrusive alert that only appears when device is genuinely offline.
 * Silent background sync when online eliminates jarring layout shifts.
 */
export const OfflineBanner: React.FC<OfflineBannerProps> = ({ isOnline }) => {
  const [pendingCount, setPendingCount] = useState<number>(0);

  useEffect(() => {
    // Only query outbox when offline to avoid unnecessary timer wakeups
    if (isOnline) return;

    const checkOutbox = async () => {
      try {
        const count = await getPendingOutboxCount();
        setPendingCount(count);
      } catch (e) {
        console.error(e);
      }
    };

    checkOutbox();
    const interval = setInterval(checkOutbox, 5000);
    return () => clearInterval(interval);
  }, [isOnline]);

  // Silent background sync when online - do NOT disrupt the interface
  if (isOnline) {
    return null;
  }

  return (
    <div
      className="w-full py-2 px-4 border-b border-amber-200/80 bg-amber-50/95 text-amber-900 text-xs font-medium transition-all"
      role="status"
    >
      <div className="flex items-center justify-between gap-3 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2 min-w-0">
          <WifiOff className="w-4 h-4 text-amber-700 flex-shrink-0" />
          <span className="truncate">
            <strong>Offline Mode:</strong> Data is saved safely on device and will sync silently when reconnected.
          </span>
        </div>
        {pendingCount > 0 && (
          <span className="bg-amber-200/80 text-amber-900 px-2.5 py-0.5 rounded-full text-3xs font-mono font-bold whitespace-nowrap">
            {pendingCount} Queued
          </span>
        )}
      </div>
    </div>
  );
};

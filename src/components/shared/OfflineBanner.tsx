import React, { useEffect, useState } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { getPendingOutboxCount } from '../../lib/db';

interface OfflineBannerProps {
  isOnline: boolean;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({ isOnline }) => {
  const [pendingCount, setPendingCount] = useState<number>(0);

  useEffect(() => {
    const checkOutbox = async () => {
      try {
        const count = await getPendingOutboxCount();
        setPendingCount(count);
      } catch (e) {
        console.error(e);
      }
    };

    checkOutbox();
    const interval = setInterval(checkOutbox, 3000);
    return () => clearInterval(interval);
  }, [isOnline]);

  if (isOnline && pendingCount === 0) {
    return null;
  }

  return (
    <div
      className={`w-full py-2 px-4 border-b flex items-center justify-between text-xs font-medium transition-colors ${
        !isOnline
          ? 'bg-amber-50 border-amber-200 text-amber-900'
          : 'bg-blue-50 border-blue-200 text-blue-900'
      }`}
    >
      <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
        {!isOnline ? (
          <>
            <WifiOff className="w-4 h-4 text-amber-600 flex-shrink-0 animate-pulse" />
            <span>
              <strong>Site Offline Mode:</strong> Network disconnected. All attendance & material entries are saved safely in device storage and will auto-sync when connection resumes.
            </span>
          </>
        ) : (
          <>
            <RefreshCw className="w-4 h-4 text-blue-600 flex-shrink-0 animate-spin" />
            <span>
              <strong>Synchronizing:</strong> Reconnected! Syncing {pendingCount} offline transaction(s) to cloud database...
            </span>
          </>
        )}
        {pendingCount > 0 && (
          <span className="ml-auto bg-white/80 px-2 py-0.5 rounded-full border border-current text-2xs font-bold tabular-nums">
            {pendingCount} Queued
          </span>
        )}
      </div>
    </div>
  );
};

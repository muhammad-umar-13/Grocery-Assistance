import React from 'react';
import { Bell, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const NotificationEmptyState: React.FC = () => {
  const isOnline = useOnlineStatus();

  return (
    <div className="p-8 text-center text-slate-500 dark:text-slate-400">
      {isOnline ? (
        <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
      ) : (
        <WifiOff className="w-8 h-8 mx-auto mb-2 text-amber-500 opacity-40" />
      )}
      <p className="text-sm font-medium">
        {isOnline ? 'No notifications yet' : 'You are currently offline'}
      </p>
      <p className="text-xs opacity-60 mt-1">
        {isOnline 
          ? "We'll let you know when things happen." 
          : "Sync will resume once you're back online."}
      </p>
    </div>
  );
};

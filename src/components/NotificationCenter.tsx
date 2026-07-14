import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, BellDot } from 'lucide-react';
import { useNotifications } from '../hooks/useNotifications';
import { useAuth } from '../hooks/useAuth';
import { NotificationItem } from './NotificationItem';
import { NotificationEmptyState } from './NotificationEmptyState';
import { NotificationHeader } from './NotificationHeader';
import { useClickOutside } from '../hooks/useClickOutside';
import { requestNotificationPermission } from '../utils/webNotifications';

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotifications();
  const { user } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const [permission, setPermission] = useState<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);

  const handleRequestPermission = async () => {
    const granted = await requestNotificationPermission();
    setPermission(granted ? 'granted' : 'denied');
  };

  return (
    <div className="relative" ref={containerRef}>
      <button 
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500"
      >
        {unreadCount > 0 ? <BellDot className="w-6 h-6 text-emerald-500" /> : <Bell className="w-6 h-6" />}
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white dark:border-slate-900">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden"
          >
            <NotificationHeader 
              permission={permission}
              unreadCount={unreadCount}
              totalCount={notifications.length}
              onPermissionRequest={handleRequestPermission}
              onMarkAllRead={markAllAsRead}
              onClearAll={clearAll}
              onClose={() => setIsOpen(false)}
            />

            <div className="max-h-[60vh] overflow-y-auto">
              <AnimatePresence initial={false}>
                {notifications.length === 0 ? (
                  <NotificationEmptyState />
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.map((notification) => (
                      <NotificationItem
                        key={notification.id}
                        notification={notification}
                        currentUserId={user?.uid || ''}
                        onMarkRead={markAsRead}
                      />
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

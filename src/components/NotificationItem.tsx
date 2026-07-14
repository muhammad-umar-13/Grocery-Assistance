import React from 'react';
import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';
import { AppNotification } from '../types';

interface NotificationItemProps {
  notification: AppNotification;
  currentUserId: string;
  onMarkRead: (id: string) => void;
}

export const NotificationItem: React.FC<NotificationItemProps> = ({ 
  notification, 
  currentUserId, 
  onMarkRead 
}) => {
  const isRead = notification.readBy?.includes(currentUserId);

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={`p-4 border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${
        !isRead ? 'bg-emerald-50/30 dark:bg-emerald-500/5' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-800 dark:text-white">
            {notification.title}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {notification.message}
          </p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 font-mono">
            {notification.createdAt?.toDate?.().toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            }) || 'Just now'}
          </p>
        </div>
        {!isRead && (
          <button 
            onClick={() => onMarkRead(notification.id)}
            className="p-1 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 rounded-full transition-colors"
            title="Mark as read"
          >
            <Check className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
};

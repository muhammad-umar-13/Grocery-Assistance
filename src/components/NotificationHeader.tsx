import React from 'react';
import { MonitorOff, MonitorCheck, X, WifiOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface NotificationHeaderProps {
  permission: NotificationPermission;
  unreadCount: number;
  totalCount: number;
  onPermissionRequest: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onClose: () => void;
}

export const NotificationHeader: React.FC<NotificationHeaderProps> = ({
  permission, 
  unreadCount, 
  totalCount, 
  onPermissionRequest, 
  onMarkAllRead, 
  onClearAll, 
  onClose
}) => {
  const { user } = useAuth();
  const isOnline = useOnlineStatus();
  
  return (
    <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/30">
      <div>
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-slate-800 dark:text-white">Notifications</h3>
          {!isOnline && (
            <span className="flex items-center gap-1 text-[10px] bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
              <WifiOff className="w-3 h-3" /> Offline
            </span>
          )}
        </div>
        <p className="text-[10px] text-slate-500 dark:text-slate-400">
          {totalCount} total • {unreadCount} unread
        </p>
      </div>
      
      <div className="flex gap-2 items-center">
        {/* Desktop Permission Toggle/Status */}
        <button 
          onClick={onPermissionRequest}
          disabled={permission === 'denied'}
          className={`p-1.5 rounded-md transition-all flex items-center gap-1.5 border ${
            permission === 'granted' 
              ? 'text-emerald-600 border-emerald-100 bg-emerald-50 dark:bg-emerald-900/20 dark:border-emerald-800' 
              : permission === 'denied'
                ? 'text-red-400 border-red-100 cursor-not-allowed opacity-50'
                : 'text-slate-400 border-slate-100 hover:border-emerald-200 hover:text-emerald-500'
          }`}
          title={permission === 'denied' ? 'Notifications blocked by browser' : 'Toggle Desktop Alerts'}
        >
          {permission === 'granted' ? <MonitorCheck className="w-4 h-4" /> : <MonitorOff className="w-4 h-4" />}
          <span className="text-[10px] font-semibold uppercase tracking-wider">
            {permission === 'granted' ? 'Live' : permission === 'denied' ? 'Blocked' : 'Enable'}
          </span>
        </button>

        <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-700 mx-1" />

        {unreadCount > 0 && (
          <button onClick={onMarkAllRead} className="text-xs text-emerald-600 font-semibold hover:text-emerald-700">Mark read</button>
        )}
        {totalCount > 0 && (
          <button onClick={onClearAll} className="text-xs text-slate-400 font-medium hover:text-red-500 ml-1">Clear</button>
        )}
        <button onClick={onClose} className="sm:hidden text-slate-400 ml-1"><X className="w-5 h-5" /></button>
      </div>
    </div>
  );
};

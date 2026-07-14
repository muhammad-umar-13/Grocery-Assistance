import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WifiOff, AlertCircle } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="bg-amber-500 text-white overflow-hidden"
        >
          <div className="px-6 py-2 flex items-center justify-center gap-3 text-sm font-bold">
            <WifiOff className="w-4 h-4" />
            <span>You're currently offline. Your changes will sync when you're back online.</span>
            <div className="flex items-center gap-1 bg-amber-600 px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider">
              <AlertCircle className="w-3 h-3" />
              <span>Persistence Active</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import React from 'react';
import { Monitor, HelpCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TvRemoteGuideProps {
  isActive: boolean;
  onDismiss: () => void;
}

export const TvRemoteGuide: React.FC<TvRemoteGuideProps> = ({ isActive, onDismiss }) => {
  React.useEffect(() => {
    if (isActive) {
      const timer = setTimeout(onDismiss, 5000);
      return () => clearTimeout(timer);
    }
  }, [isActive, onDismiss]);

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.95 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] w-full max-w-md px-4"
        >
          <div className="bg-slate-900/95 dark:bg-gray-900/95 text-slate-100 p-4 rounded-3xl shadow-2xl border border-slate-800 backdrop-blur-md flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Monitor className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold tracking-wider uppercase text-emerald-400">TV Mode Enabled</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Main screen remote controls are active</p>
                </div>
              </div>
              <button
                onClick={onDismiss}
                className="p-1.5 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors"
                title="Dismiss TV Mode"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="border-t border-slate-800 pt-2 flex items-center justify-between text-[11px] text-slate-300">
              <div className="flex items-center gap-1">
                <span className="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono font-bold text-[9px] border border-slate-700">▲▼◀▶</span>
                <span>D-pad to Move</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono font-bold text-[9px] border border-slate-700">OK / Enter</span>
                <span>Select</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono font-bold text-[9px] border border-slate-700">Back</span>
                <span>Go Back</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

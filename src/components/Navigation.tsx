import { ShoppingBasket, BookOpen, History, Users, Wifi, WifiOff, Heart, Sun, Moon, Undo2, Mic, MicOff } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { NotificationCenter } from './NotificationCenter';

interface HeaderProps {
  user: any;
  isDarkMode: boolean;
  toggleTheme: () => void;
  undoInfo: { id: string; name: string } | null;
  onUndo: () => void;
  onOpenSettings: () => void;
  isLiveActive?: boolean;
  onLiveToggle?: () => void;
  transcription?: string;
}

export function Header({ 
  user, 
  isDarkMode, 
  toggleTheme, 
  undoInfo, 
  onUndo, 
  onOpenSettings,
  isLiveActive,
  onLiveToggle,
  transcription 
}: HeaderProps) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <header className="bg-white dark:bg-gray-900 sticky top-0 z-50 border-b border-slate-100 dark:border-gray-800 px-4 h-14 flex justify-between items-center shadow-sm dark:shadow-lg transition-colors duration-300">
      <div className="flex items-center gap-2">
        <button 
          onClick={onOpenSettings}
          data-focus-index={-100}
          className="bg-emerald-600 p-1.5 rounded-lg shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-all active:scale-95 focus-visible:ring-4 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          title="Open AI Settings"
        >
          <ShoppingBasket className="w-5 h-5 text-white" />
        </button>
        <h1 className="font-bold text-xl text-emerald-800 dark:text-emerald-400 font-display hidden xs:block">Grocery Assistant</h1>
      </div>

      {/* Live Transcription Area */}
      <div className="flex-1 max-w-[150px] xs:max-w-[200px] sm:max-w-xs px-2">
        <AnimatePresence mode="wait">
          {transcription && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-emerald-500/10 dark:bg-emerald-500/20 px-3 py-1.5 rounded-xl border border-emerald-500/20 dark:border-emerald-500/30 overflow-hidden backdrop-blur-sm"
            >
              <p className="text-[10px] sm:text-xs text-emerald-700 dark:text-emerald-400 font-bold truncate">
                {transcription}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      <div className="flex items-center gap-2">
        <AnimatePresence>
          {undoInfo && (
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              onClick={onUndo}
              className="flex items-center gap-1.5 bg-amber-500 text-white px-3 py-1.5 rounded-xl text-[10px] font-bold shadow-lg shadow-amber-500/20 active:scale-95 mr-1"
              title={`Undo unfavorite ${undoInfo.name}`}
            >
              <Undo2 className="w-3.5 h-3.5" />
              UNDO
            </motion.button>
          )}
        </AnimatePresence>

        <NotificationCenter />

        <button 
          onClick={onLiveToggle}
          data-focus-index={-50}
          className={`p-2 rounded-xl transition-all active:scale-95 flex items-center relative focus-visible:ring-4 focus-visible:ring-red-500 focus-visible:ring-offset-2 ${
            isLiveActive 
              ? 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400' 
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-gray-800'
          }`}
          title="Toggle AI Voice Assistant"
        >
          {isLiveActive ? <Mic className="w-5 h-5 animate-pulse" /> : <MicOff className="w-5 h-5" />}
          {isLiveActive && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-gray-900" />}
        </button>

        <button 
          onClick={toggleTheme}
          data-focus-index={-40}
          className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-gray-800 transition-all active:scale-95 hidden sm:flex items-center gap-2"
          aria-label="Toggle theme"
        >
          {isDarkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
        </button>

        <div className={`hidden xs:flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
          isOnline ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400'
        }`}>
          {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          {isOnline ? 'LIVE' : 'OFFLINE'}
        </div>
        <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center border border-emerald-200 dark:border-emerald-800 overflow-hidden shrink-0">
          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
            {user?.displayName?.charAt(0) || 'U'}
          </span>
        </div>
      </div>
    </header>
  );
}

interface NavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  counts: {
    list: number;
    favorites: number;
    cart: number;
  };
}

export function BottomNav({ activeTab, setActiveTab, counts }: NavProps) {
  const tabs = [
    { id: 'list', label: 'Master', icon: ShoppingBasket, count: counts.list },
    { id: 'favorites', label: 'Favorites', icon: Heart, count: counts.favorites },
    { id: 'cart', label: 'To Buy', icon: History, count: counts.cart },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-950 border-t border-slate-100 dark:border-gray-800 px-4 py-2 flex justify-around items-center z-50 safe-area-bottom shadow-[0_-10px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_-10px_20px_rgba(0,0,0,0.5)] transition-colors duration-300">
      {tabs.map(({ id, label, icon: Icon, count }, idx) => (
        <button
          key={id}
          onClick={() => setActiveTab(id)}
          data-focus-index={9000 + idx} // Very high index for sticky footer
          className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all duration-200 ${
            activeTab === id 
              ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' 
              : 'text-slate-400 dark:text-gray-500'
          }`}
        >
          <Icon className={`w-6 h-6 ${activeTab === id ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
        </button>
      ))}
    </nav>
  );
}

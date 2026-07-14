import React, { useState, useEffect } from 'react';
import { useAuth } from './hooks/useAuth';
import { useGroceryApp } from './hooks/useGroceryApp';
import { Header, BottomNav } from './components/Navigation';
import { VoiceInput } from './components/VoiceInput';
import { AuthFlow } from './components/AuthFlow';
import { SettingsDialog } from './components/SettingsDialog';
import { OfflineBanner } from './components/OfflineBanner';
import { useTvNavigation } from './hooks/useTvNavigation';
import { TvRemoteGuide } from './components/TvRemoteGuide';
import { Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LiveConversation } from './components/LiveConversation';
import { processOfflineCommand } from './lib/offlineIntelligence';
import { MainScreen } from './components/MainScreen';
import { useFocusManager } from './hooks/useFocusManager';

type TabType = 'list' | 'favorites' | 'cart';

export default function App() {
  const { 
    user, family, loading: authLoading, 
    loginAnonymously, joinFamily, joinFamilyByCode, resetFamilyCode 
  } = useAuth();
  const groceryApp = useGroceryApp(user);
  const { items, addItem, toggleComplete, updateQuantity, deleteItem, seedData, toggleFavorite, toggleNeeded } = groceryApp;
  
  const { isTvMode, setIsTvMode } = useTvNavigation();
  
  const [activeTab, setActiveTab] = useState<TabType>('favorites');
  const [undoInfo, setUndoInfo] = useState<{ id: string; name: string } | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [isLiveOpen, setIsLiveOpen] = useState(false);

  // Explicitly manage focus across interactive elements for predictable keyboard navigation
  // Disable it only if truly global modal overlays are blocking interactions
  useFocusManager('[data-focus-index]', isSettingsOpen || isLiveOpen);
  const [transcription, setTranscription] = useState('');
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [prevTab, setPrevTab] = useState<TabType>(activeTab);

  useEffect(() => { if (lastAction) { const timer = setTimeout(() => setLastAction(null), 3000); return () => clearTimeout(timer); } }, [lastAction]);
  useEffect(() => { setPrevTab(activeTab); }, [activeTab]);

  const tabOrder = ['list', 'favorites', 'cart'];
  const direction = tabOrder.indexOf(activeTab) > tabOrder.indexOf(prevTab) ? 1 : -1;

  useEffect(() => {
    isDarkMode ? document.documentElement.classList.add('dark') : document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const handleToggleFavorite = async (id: string, isFavorite: boolean) => {
    if (!isFavorite) {
      const item = items.find(i => i.id === id);
      if (item) { setUndoInfo({ id, name: item.urduName || item.name }); setTimeout(() => setUndoInfo(c => c?.id === id ? null : c), 5000); }
    } else setUndoInfo(c => c?.id === id ? null : c);
    await toggleFavorite(id, isFavorite);
  };
  const undoUnfavorite = async () => { if (undoInfo) { await toggleFavorite(undoInfo.id, true); setUndoInfo(null); } };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { if (undoInfo) { e.preventDefault(); undoUnfavorite(); } }
      if (e.key === '1') setActiveTab('list');
      if (e.key === '2') setActiveTab('favorites');
      if (e.key === '3') setActiveTab('cart');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undoInfo]);

  const favoriteItems = items.filter(i => i.isFavorite).sort((a, b) => {
    const timeA = a.completedAt?.seconds || 0; const timeB = b.completedAt?.seconds || 0;
    if (timeA !== timeB) return timeB - timeA;
    return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
  });
  const cartItems = items.filter(i => i.isNeeded);

  const shareCart = async () => {
    const listToShare = items.filter(i => i.isNeeded && !i.isCompleted);
    if (listToShare.length === 0) return;
    const text = `My Grocery List:\n${listToShare.map((item, i) => `${i + 1}. ${item.name}${item.urduName ? ` - ${item.urduName}` : ''}${item.quantity > 1 ? ` (${item.quantity})` : ''}`).join('\n')}`;
    if (navigator.share) try { await navigator.share({ title: 'Grocery List', text }); } catch (err) { console.error('Share failed', err); }
    else { navigator.clipboard.writeText(text); alert('List copied!'); }
  };

  if (authLoading) return <div className={`min-h-screen flex items-center justify-center transition-colors duration-300 ${isDarkMode ? 'bg-[#0f1111]' : 'bg-white'}`}><Loader2 className="w-10 h-10 animate-spin text-emerald-500" /></div>;

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-[#0f1111] flex flex-col transition-colors duration-300 ${isDarkMode ? 'dark' : ''}`}>
      <OfflineBanner />
      {!user?.familyId ? <AuthFlow onLogin={loginAnonymously} onJoinFamily={joinFamily} userId={user?.uid} /> : (
        <>
          <Header 
            user={user} isDarkMode={isDarkMode} toggleTheme={() => setIsDarkMode(p => !p)} undoInfo={undoInfo} onUndo={undoUnfavorite}
            onOpenSettings={() => setIsSettingsOpen(true)} isLiveActive={isLiveOpen} onLiveToggle={() => setIsLiveOpen(p => !p)} transcription={lastAction || transcription}
          />
          <MainScreen activeTab={activeTab} direction={direction} items={items} favoriteItems={favoriteItems} cartItems={cartItems} deleteItem={deleteItem} updateQuantity={updateQuantity} handleToggleFavorite={handleToggleFavorite} seedData={seedData} addItem={addItem} toggleNeeded={toggleNeeded} toggleComplete={toggleComplete} shareCart={shareCart} />
          {activeTab === 'list' && <VoiceInput onAdd={addItem} />}
          <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} counts={{ list: items.length, favorites: favoriteItems.length, cart: cartItems.length }} />
          <AnimatePresence>
            {lastAction && (
              <motion.div initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.9 }} className="fixed bottom-32 left-1/2 -translate-x-1/2 z-50 bg-slate-900 dark:bg-emerald-600 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 font-bold whitespace-nowrap border border-white/20">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />{lastAction}
              </motion.div>
            )}
          </AnimatePresence>
          <LiveConversation isOpen={isLiveOpen} isBackground={true} onClose={() => { setIsLiveOpen(false); setTranscription(''); setTimeout(() => setLastAction(null), 2000); }} onTranscription={setTranscription} onAction={(a) => setLastAction(`✨ ${a}`)} currentItems={items} onAddLocal={(name) => { const result = processOfflineCommand(name, items); addItem(result.itemName || name, result.category || 'Pantry', result.quantity || 1, result.unit || ''); }} onUpdateLocal={(id, updates) => { if (updates.isNeeded !== undefined) toggleNeeded(id, updates.isNeeded); if (updates.isFavorite !== undefined) handleToggleFavorite(id, updates.isFavorite); }} onNavigate={(tab) => setActiveTab(tab as TabType)} />
          <SettingsDialog isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} family={family} onJoinFamily={joinFamilyByCode} onResetCode={resetFamilyCode} />
          <TvRemoteGuide isActive={isTvMode} onDismiss={() => { setIsTvMode(false); localStorage.setItem('tvModeDismissed', 'true'); }} />
        </>
      )}
    </div>
  );
}

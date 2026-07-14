import { useState, useEffect } from 'react';
import { X, Mic, MicOff, Volume2, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { processOfflineCommand } from '../../lib/offlineIntelligence';
import { useLiveAudio } from './useLiveAudio';
import { useOfflineSpeech } from './useOfflineSpeech';

interface LiveConversationProps {
  isOpen: boolean;
  onClose: () => void;
  isBackground?: boolean;
  onTranscription?: (text: string) => void;
  onAction?: (action: string) => void;
  currentItems?: any[];
  onAddLocal?: (name: string) => void;
  onUpdateLocal?: (id: string, updates: any) => void;
  onNavigate?: (tab: string) => void;
}

export function LiveConversation({ 
  isOpen, 
  onClose, 
  isBackground = false,
  onTranscription, 
  onAction,
  currentItems = [],
  onAddLocal,
  onUpdateLocal,
  onNavigate
}: LiveConversationProps) {
  const [transcription, setTranscription] = useState('');
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [liveActions, setLiveActions] = useState<{id: string, text: string}[]>([]);
  
  useEffect(() => {
    const handleStatus = () => setIsOffline(!navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);
    return () => {
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
    };
  }, []);

  const handleMessage = (msg: any) => {
    if (msg.audio) playAudioChunk(msg.audio);
    else if (msg.text) {
      setTranscription(msg.text);
      if (msg.text.length > 3) handleLocalCommand(msg.text, false);
    } else if (msg.action && onAction) {
      onAction(msg.action);
    } else if (msg.interrupted) {
      stopPlayback();
    }
  };

  const { connect, disconnect, playAudioChunk, stopPlayback, isConnecting, isConnected, isRecording: isOnlineRecording, error: onlineError } = useLiveAudio(handleMessage);
  
  const handleOfflineTranscription = (text: string, isFinal: boolean) => {
    setTranscription(text);
    if (!isFinal && text.length > 5) {
      const draft = processOfflineCommand(text, currentItems);
      if (draft.action !== 'none' && draft.action !== 'nav') {} // Draft visualization
    }
    if (isFinal) handleLocalCommand(text, true);
  };
  
  const { startOfflineRecognition, stopOfflineRecognition, isRecording: isOfflineRecording, error: offlineError } = useOfflineSpeech(handleOfflineTranscription);

  useEffect(() => {
    if (isOpen && !isBackground) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => document.body.classList.remove('modal-open');
  }, [isOpen, isBackground]);

  useEffect(() => {
    if (isOpen) {
      if (isOffline) startOfflineRecognition();
      else connect();
    } else {
      disconnect();
      stopOfflineRecognition();
    }
    return () => {
      disconnect();
      stopOfflineRecognition();
    };
  }, [isOpen, isOffline]);

  useEffect(() => {
    if (onTranscription) onTranscription(transcription);
  }, [transcription, onTranscription]);

  const handleLocalCommand = (text: string, isFromOfflineRecognition: boolean = false) => {
    const result = processOfflineCommand(text, currentItems);
    if (result.action === 'none') return;

    const sourcePrefix = isFromOfflineRecognition ? 'Offline: ' : '⚡ ';
    const actionText = `${sourcePrefix}${result.action === 'add' ? 'Adding' : 'Updating'} ${result.itemName}`;
    
    const actionId = Math.random().toString(36).substr(2, 9);
    setLiveActions(prev => [{ id: actionId, text: actionText }, ...prev].slice(0, 3));
    
    setTimeout(() => {
      setLiveActions(prev => prev.filter(a => a.id !== actionId));
    }, 4000);

    if (result.action === 'add' && onAddLocal) {
      onAddLocal(result.itemName);
      if (onAction) onAction(`${sourcePrefix}Added ${result.itemName}`);
    } else if (result.action === 'update_needed' && onUpdateLocal) {
      const item = currentItems.find(i => i.name.toLowerCase() === result.itemName.toLowerCase());
      if (item) {
        onUpdateLocal(item.id, { isNeeded: true });
        if (onAction) onAction(`${sourcePrefix}Added ${result.itemName} to buy list`);
      }
    } else if (result.action === 'update_favorite' && onUpdateLocal) {
      const item = currentItems.find(i => i.name.toLowerCase() === result.itemName.toLowerCase());
      if (item) {
        onUpdateLocal(item.id, { isFavorite: true });
        if (onAction) onAction(`${sourcePrefix}Favorited ${result.itemName}`);
      }
    } else if (result.action === 'nav' && result.targetTab && onNavigate) {
      onNavigate(result.targetTab);
      if (onAction) onAction(`${sourcePrefix}Switched to ${result.targetTab}`);
    }
  };

  const error = isOffline ? offlineError : onlineError;
  const isRecording = isOffline ? isOfflineRecording : isOnlineRecording;
  const isActuallyConnected = isOffline ? isRecording : isConnected;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <div className={`fixed z-[60] flex flex-col gap-2 transition-all duration-500 ${isBackground ? 'top-20 left-4 right-4 pointer-events-none' : 'top-6 left-6 right-20'}`}>
            <AnimatePresence mode="popLayout">
              {liveActions.map(action => (
                <motion.div
                  key={action.id}
                  initial={{ opacity: 0, x: -20, scale: 0.8 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 20, scale: 0.8 }}
                  className="bg-emerald-500/90 backdrop-blur text-white px-4 py-2 rounded-2xl shadow-lg flex items-center gap-2 text-sm font-bold w-fit pointer-events-auto"
                >
                  <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  {action.text}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {!isBackground && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-[32px] overflow-hidden shadow-2xl relative"
              >
                <div className="p-8 pb-12 flex flex-col items-center gap-8">
                  <div className="w-full flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${isActuallyConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                      <span className="text-sm font-bold text-slate-500 dark:text-gray-400 uppercase tracking-widest">
                        {isOffline ? 'Offline Intelligence' : 'Gemini AI Live'}
                      </span>
                    </div>
                    <button 
                      onClick={onClose}
                      className="p-2 hover:bg-slate-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                    >
                      <X className="w-6 h-6 text-slate-500" />
                    </button>
                  </div>

                  <div className="w-48 h-48 rounded-full bg-slate-50 dark:bg-gray-800 flex items-center justify-center relative">
                    <AnimatePresence>
                      {isRecording && (
                        <>
                          <motion.div 
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: [1, 1.5, 1], opacity: [0.1, 0.3, 0.1] }}
                            transition={{ repeat: Infinity, duration: 2 }}
                            className="absolute inset-0 rounded-full bg-emerald-500"
                          />
                          <motion.div 
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: [1, 2, 1], opacity: [0.05, 0.15, 0.05] }}
                            transition={{ repeat: Infinity, duration: 3, delay: 0.5 }}
                            className="absolute inset-0 rounded-full bg-emerald-500"
                          />
                        </>
                      )}
                    </AnimatePresence>
                    <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 ${isRecording ? 'bg-emerald-500 text-white shadow-emerald-200 dark:shadow-emerald-900/20 shadow-2xl' : 'bg-slate-200 dark:bg-gray-700 text-slate-400'}`}>
                      {isRecording ? <Mic className="w-12 h-12" /> : <MicOff className="w-12 h-12" />}
                    </div>
                  </div>

                  <div className="w-full text-center space-y-4 min-h-[100px] flex flex-col justify-center">
                    {error ? (
                      <div className="flex items-center justify-center gap-2 text-rose-500 font-medium">
                        <AlertCircle className="w-5 h-5" />
                        {error}
                      </div>
                    ) : (
                      <div className="px-4">
                        <p className="text-xl font-medium text-slate-700 dark:text-gray-200 leading-relaxed italic">
                          {transcription ? (
                            transcription.split(' ').map((word, i) => {
                              const isAction = ['add', 'le', 'ao', 'khatam', 'chahiye', 'need', 'buy', 'get', 'kholo', 'go'].includes(word.toLowerCase());
                              return (
                                <span key={i} className={isAction ? 'text-emerald-500 font-bold not-italic' : ''}>
                                  {word}{' '}
                                </span>
                              );
                            })
                          ) : (
                            <span className="opacity-50">
                              {isConnecting ? "Connecting..." : "Listening..."}
                            </span>
                          )}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="w-full pt-4 border-t border-slate-100 dark:border-gray-800 flex justify-center gap-6">
                    <div className="flex flex-col items-center gap-1">
                      <div className={`p-3 rounded-2xl ${!isOffline ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                        <Volume2 className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Gemini</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <div className={`p-3 rounded-2xl ${isOffline ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold uppercase text-slate-400">Local</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </>
      )}
    </AnimatePresence>
  );
}

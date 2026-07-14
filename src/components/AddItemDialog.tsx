import { Mic, Send, X, Loader2, CloudOff } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { parseOffline } from '../utils/offlineParser';
import { Category, CATEGORIES } from '../types';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface AddItemDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (name: string, category: string, quantity: number, notes: string, urduName?: string) => void;
  initialCategory?: string;
}

export function AddItemDialog({ isOpen, onClose, onAdd, initialCategory }: AddItemDialogProps) {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || CATEGORIES[0]);
  const [lang, setLang] = useState<'en-US' | 'ur-PK'>('ur-PK');
  const isOnline = useOnlineStatus();

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => document.body.classList.remove('modal-open');
  }, [isOpen]);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      window.speechSynthesis.speak(utterance);
    }
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = lang; 

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript('');
    };

    recognition.onresult = (event: any) => {
      const current = event.resultIndex;
      const text = event.results[current][0].transcript;
      setTranscript(text);
    };

    recognition.onend = () => {
      setIsListening(false);
      if (transcript) handleProcess(transcript);
    };

    recognition.start();
  };

  const handleProcess = async (text: string) => {
    setIsProcessing(true);
    try {
      const res = await fetch('/api/parse-item', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      
      if (!res.ok) throw new Error("Offline or server error");
      
      const data = await res.json();
      if (data.name) {
        onAdd(data.name, initialCategory || data.category || selectedCategory, data.quantity, data.notes, data.urduName);
        speak(`Added ${data.quantity} ${data.name}`);
        onClose();
        setTranscript('');
        setManualInput('');
      }
    } catch (err) {
      console.warn("Parsing failed, using local offline parser:", err);
      const localData = parseOffline(text);
      onAdd(localData.name, initialCategory || localData.category || selectedCategory, localData.quantity, localData.notes, localData.urduName);
      speak(`Added ${localData.quantity} ${localData.name}`);
      onClose();
      setTranscript('');
      setManualInput('');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 backdrop-blur-sm p-4">
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="bg-white dark:bg-gray-900 w-full max-w-md rounded-t-3xl p-6 shadow-2xl border-t border-slate-100 dark:border-gray-800 relative focus-modal"
          >
            <button 
              onClick={onClose}
              data-focus-index={0}
              className="absolute right-4 top-4 p-2 text-slate-400 dark:text-gray-500 hover:bg-slate-100 dark:hover:bg-gray-800 rounded-full"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="flex items-center justify-between mb-6 pr-8">
              <h2 className="font-display font-bold text-xl text-slate-800 dark:text-gray-100">
                Add {initialCategory ? `to ${initialCategory}` : 'Item'}
              </h2>
              <div className="flex bg-slate-100 dark:bg-gray-800 p-1 rounded-xl">
                <button 
                  onClick={() => setLang('en-US')}
                  data-focus-index={1}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${lang === 'en-US' ? 'bg-white dark:bg-emerald-600 text-emerald-600 dark:text-white shadow-sm' : 'text-slate-400 dark:text-gray-500'}`}
                >
                  English
                </button>
                <button 
                  onClick={() => setLang('ur-PK')}
                  data-focus-index={2}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${lang === 'ur-PK' ? 'bg-white dark:bg-emerald-600 text-emerald-600 dark:text-white shadow-sm' : 'text-slate-400 dark:text-gray-500'}`}
                >
                  اردو
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {!initialCategory && (
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                  {CATEGORIES.map((cat, idx) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      data-focus-index={10 + idx}
                      className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all outline-none focus:ring-2 focus:ring-emerald-500 ${
                        selectedCategory === cat 
                        ? 'bg-emerald-600 text-white' 
                        : 'bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-400'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}

              <div 
                onClick={startListening}
                tabIndex={0}
                data-focus-index={20}
                onKeyDown={(e) => e.key === 'Enter' && startListening()}
                className="border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center gap-4 transition-colors cursor-pointer outline-none bg-slate-50 dark:bg-gray-800/50 border-slate-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-gray-800 focus:ring-2 focus:ring-emerald-500"
              >
                <div className={`p-4 rounded-full ${isListening ? 'bg-emerald-600 animate-pulse' : 'bg-emerald-100 dark:bg-emerald-900/50'}`}>
                  <Mic className={`w-8 h-8 ${isListening ? 'text-white' : 'text-emerald-600 dark:text-emerald-500'}`} />
                </div>
                <p className="text-sm font-medium text-slate-600 dark:text-gray-400">
                  {isListening ? 'Listening...' : lang === 'ur-PK' ? 'بولیں (جیسے: پیاز اور ٹماٹر)' : 'Tap to speak'}
                </p>
                {transcript && (
                  <p className="text-slate-800 dark:text-gray-200 font-medium italic text-center">"{transcript}"</p>
                )}
              </div>

              <div className="relative">
                <input 
                  type="text"
                  placeholder={lang === 'ur-PK' ? 'یا یہاں لکھیں...' : 'Or type manually...'}
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && manualInput && handleProcess(manualInput)}
                  data-focus-index={30}
                  className="w-full pl-4 pr-12 py-4 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-2xl text-slate-900 dark:text-gray-100 placeholder:text-slate-400 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all shadow-sm"
                />
                <button 
                  disabled={!manualInput || isProcessing}
                  onClick={() => handleProcess(manualInput)}
                  data-focus-index={31}
                  className="absolute right-2 top-2 p-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-50 outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </button>
              </div>

              {!isOnline && (
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-900/20 px-4 py-3 rounded-2xl text-xs font-bold border border-amber-100 dark:border-amber-900/30">
                  <CloudOff className="w-4 h-4" />
                  <span>Working offline. Data is saved locally and will sync later.</span>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

import { X, Settings2, Save, Key, MessageSquare, Users, Copy, Check, LogOut, RefreshCw, Loader2, Download } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Family } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  family: Family | null;
  onJoinFamily: (code: string) => Promise<void>;
  onResetCode: () => Promise<string | void>;
}

export function SettingsDialog({ 
  isOpen, onClose, family, onJoinFamily, onResetCode 
}: SettingsDialogProps) {
  const [isResetting, setIsResetting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showJoinInput, setShowJoinInput] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const { isInstallable, isIOS, isStandalone, installPrompt } = usePWAInstall();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.body.classList.add('modal-open');
    } else {
      document.body.style.overflow = "unset";
      document.body.classList.remove('modal-open');
    }
    return () => {
      document.body.style.overflow = "unset";
      document.body.classList.remove('modal-open');
    };
  }, [isOpen]);

  const copyCode = () => {
    if (family?.familyCode) {
      navigator.clipboard.writeText(family.familyCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleJoin = async () => {
    if (!joinCode.trim()) return;
    setIsJoining(true);
    try {
      await onJoinFamily(joinCode.trim());
      setShowJoinInput(false);
      setJoinCode("");
    } catch (error) {
      alert("Invalid code or error joining family");
    } finally {
      setIsJoining(false);
    }
  };

  const handleResetCode = async () => {
    if (!window.confirm("Are you sure? This will change your family code. Existing members won't be affected but new members will need the new code.")) return;
    setIsResetting(true);
    try {
      await onResetCode();
    } catch (error) {
      alert("Failed to reset code");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[95%] max-w-md bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl z-[101] overflow-hidden border border-slate-100 dark:border-gray-800"
          >
            <div className="flex flex-col h-[85vh] max-h-[600px]">
              {/* Header */}
              <div className="p-6 pb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-100 dark:bg-emerald-900/50 rounded-2xl">
                    <Settings2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-gray-100">Settings</h2>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest">Configuration & Family</p>
                  </div>
                </div>
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              {/* Content area */}
              <div className="flex-grow overflow-hidden relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key="family"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="p-6 h-full flex flex-col justify-center space-y-6"
                  >
                    <div className="bg-slate-50 dark:bg-gray-800/40 p-6 rounded-[2rem] border border-slate-100 dark:border-gray-800 space-y-5">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider mb-1">Active Family</p>
                          <p className="text-xl font-bold text-slate-800 dark:text-gray-100">{family?.name || 'Loading...'}</p>
                        </div>
                        <button 
                          onClick={() => setShowJoinInput(!showJoinInput)}
                          className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1.5 rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-all"
                        >
                          {showJoinInput ? 'CANCEL' : 'JOIN NEW'}
                        </button>
                      </div>

                      {!showJoinInput ? (
                        <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-900/50 rounded-2xl border border-slate-100 dark:border-gray-800">
                          <div className="flex flex-col">
                            <p className="text-[9px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-tighter">Family Code</p>
                            <AnimatePresence mode="wait">
                              <motion.p 
                                key={family?.familyCode}
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tracking-widest text-lg"
                              >
                                {family?.familyCode}
                              </motion.p>
                            </AnimatePresence>
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={handleResetCode}
                              disabled={isResetting}
                              className="p-3 bg-slate-50 dark:bg-gray-800 rounded-xl transition-all text-slate-400 hover:text-amber-500 active:scale-95 disabled:opacity-50"
                              title="Reset Family Code"
                            >
                              {isResetting ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
                            </button>
                            <button 
                              onClick={copyCode}
                              className="p-3 bg-slate-50 dark:bg-gray-800 rounded-xl transition-all text-slate-400 hover:text-emerald-500 active:scale-95"
                              title="Copy Code"
                            >
                              {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={joinCode}
                            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                            placeholder="Enter Family Code..."
                            className="w-full px-4 py-4 bg-white dark:bg-gray-900/50 border border-slate-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm font-mono tracking-widest uppercase text-center"
                          />
                          <button
                            onClick={handleJoin}
                            disabled={isJoining || !joinCode}
                            className="w-full py-4 bg-emerald-600 text-white text-xs font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 active:scale-95 disabled:opacity-50"
                          >
                            {isJoining ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                            CONFIRM JOIN
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-[11px] text-center text-slate-400 dark:text-gray-500 leading-relaxed px-4">
                      Members of the same family share the same Master Catalog and Favorites.
                    </p>

                    {isInstallable && !isStandalone && (
                      <div className="pt-4">
                        <button
                          onClick={installPrompt}
                          className="w-full py-4 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-sm font-bold rounded-[1.5rem] flex items-center justify-center gap-2 hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition-all active:scale-95"
                        >
                          <Download className="w-5 h-5" />
                          INSTALL APP
                        </button>
                      </div>
                    )}
                    
                    {isIOS && !isStandalone && (
                      <div className="pt-4 px-2">
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-[1.5rem] text-sm text-blue-700 dark:text-blue-300">
                          <p className="font-bold mb-2 flex items-center gap-2">
                            <Download className="w-4 h-4" /> Install on iPhone/iPad
                          </p>
                          <p className="text-blue-600 dark:text-blue-400">
                            To install this app on your home screen: tap the <strong>Share</strong> button at the bottom of Safari and select <strong>"Add to Home Screen"</strong>.
                          </p>
                        </div>
                      </div>
                    )}

                    {!isInstallable && !isIOS && !isStandalone && (
                      <div className="pt-4 text-center">
                        <p className="text-xs text-slate-400 dark:text-gray-500">
                          To install this app, open it directly in Chrome or Safari (not inside an in-app browser).
                        </p>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Footer Actions */}
              <div className="p-6 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm border-t border-slate-50 dark:border-gray-800">
                <button
                  onClick={onClose}
                  className="w-full py-4 bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-600 dark:text-gray-300 font-bold rounded-[1.5rem] flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  CLOSE SETTINGS
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}


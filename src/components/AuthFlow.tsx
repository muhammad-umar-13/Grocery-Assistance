import React, { useState } from 'react';
import { ShoppingBasket, Users, PlusCircle, ArrowRight, LogIn } from 'lucide-react';
import { familyService } from '../services/familyService';

interface AuthFlowProps {
  onLogin: (name: string) => Promise<void>;
  onJoinFamily: (familyId: string, role: 'owner' | 'member') => Promise<void>;
  userId: string | undefined;
}

export function AuthFlow({ onLogin, onJoinFamily, userId }: AuthFlowProps) {
  const [step, setStep] = useState<'name' | 'action' | 'create' | 'join'>(userId ? 'action' : 'name');
  const [name, setName] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [familyCode, setFamilyCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    setLoading(true);
    await onLogin(name);
    setLoading(false);
    setStep('action');
  };

  const handleCreateFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!familyName || !userId) return;
    setLoading(true);
    const { id } = await familyService.createFamily(userId, familyName);
    await onJoinFamily(id, 'owner');
    setLoading(false);
  };

  const handleJoinFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!familyCode) return;
    setLoading(true);
    const family = await familyService.findFamilyByCode(familyCode);
    if (family) {
      await onJoinFamily(family.id, 'member');
    } else {
      alert("Family code not found.");
    }
    setLoading(false);
  };

  if (step === 'name') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-[#0f1111] transition-colors duration-300">
        <div className="bg-emerald-600 p-4 rounded-2xl mb-8 shadow-xl shadow-emerald-600/20">
          <ShoppingBasket className="w-12 h-12 text-white" />
        </div>
        <h1 className="font-display font-bold text-3xl text-emerald-800 dark:text-emerald-400 mb-2">Grocery Assistant</h1>
        <p className="text-slate-500 dark:text-gray-500 mb-10 text-center">Your shared family shopping experience</p>
        
        <form onSubmit={handleNameSubmit} className="w-full max-w-sm space-y-4">
          <input 
            type="text" 
            placeholder="What should we call you?"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-4 rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-slate-900 dark:text-gray-100 shadow-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
            required
          />
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white p-4 rounded-2xl font-bold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 active:scale-95 transition-transform"
          >
            Get Started <ArrowRight className="w-5 h-5" />
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-[#0f1111] transition-colors duration-300">
      <div className="w-full max-w-sm space-y-6">
        <h2 className="font-display font-bold text-2xl text-slate-800 dark:text-gray-100 text-center">
          {step === 'action' ? 'Welcome!' : step === 'create' ? 'Create Family' : 'Join Family'}
        </h2>

        {step === 'action' && (
          <div className="space-y-4">
            <button 
              onClick={() => setStep('create')}
              className="w-full p-6 border-2 border-slate-100 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-3xl flex items-center gap-4 hover:border-emerald-300 dark:hover:border-emerald-500/50 transition-colors shadow-sm"
            >
              <div className="bg-emerald-600 p-3 rounded-2xl">
                <PlusCircle className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-800 dark:text-gray-100">New Family</p>
                <p className="text-sm text-slate-500">Create a new shared list</p>
              </div>
            </button>
            <button 
              onClick={() => setStep('join')}
              className="w-full p-6 border-2 border-slate-100 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-3xl flex items-center gap-4 hover:border-emerald-200 dark:hover:border-emerald-500/50 transition-colors shadow-sm"
            >
              <div className="bg-slate-400 dark:bg-gray-700 p-3 rounded-2xl">
                <LogIn className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-800 dark:text-gray-100">Join Family</p>
                <p className="text-sm text-slate-500">Enter a code from a member</p>
              </div>
            </button>
          </div>
        )}

        {step === 'create' && (
          <form onSubmit={handleCreateFamily} className="space-y-4">
            <input 
              type="text" 
              placeholder="Family Name (e.g. The Smiths)"
              value={familyName}
              onChange={(e) => setFamilyName(e.target.value)}
              className="w-full p-4 rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-slate-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm"
              required
            />
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 text-white p-4 rounded-2xl font-bold shadow-lg shadow-emerald-600/20"
            >
              Create Family
            </button>
            <button onClick={() => setStep('action')} className="w-full text-slate-400 dark:text-gray-500 text-sm">Cancel</button>
          </form>
        )}

        {step === 'join' && (
          <form onSubmit={handleJoinFamily} className="space-y-4">
            <input 
              type="text" 
              placeholder="Enter Family Code"
              value={familyCode}
              onChange={(e) => setFamilyCode(e.target.value)}
              className="w-full p-4 rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-slate-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500 outline-none text-center font-bold tracking-widest shadow-sm"
              required
            />
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 text-white p-4 rounded-2xl font-bold shadow-lg shadow-emerald-600/20"
            >
              Join
            </button>
            <button onClick={() => setStep('action')} className="w-full text-slate-400 dark:text-gray-500 text-sm">Cancel</button>
          </form>
        )}
      </div>
    </div>
  );
}

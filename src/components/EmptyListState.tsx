import React from 'react';
import { FolderPlus } from 'lucide-react';

interface EmptyListStateProps {
  onSeed?: () => void;
  onAddCategory: () => void;
}

export const EmptyListState: React.FC<EmptyListStateProps> = ({ onSeed, onAddCategory }) => (
  <div className="flex flex-col items-center justify-center py-20 text-slate-400 dark:text-gray-500 px-8 text-center bg-white/50 dark:bg-gray-900/50 rounded-3xl border border-dashed border-slate-200 dark:border-gray-800 my-8">
    <div className="bg-slate-100 dark:bg-gray-900 p-6 rounded-full mb-4">
      <span className="text-4xl">🛒</span>
    </div>
    <p className="font-bold text-lg text-slate-600 dark:text-gray-300">Your shopping list is empty</p>
    <p className="text-sm mb-6">Tap the mic or type to add items!</p>
    
    <div className="flex flex-wrap justify-center gap-3">
      {onSeed && (
        <button 
          onClick={onSeed}
          data-focus-index={0}
          className="px-6 py-2.5 bg-emerald-600 text-white rounded-full font-bold shadow-lg shadow-emerald-600/20 active:scale-95 transition-all hover:bg-emerald-700"
        >
          Seed 100 Popular Items
        </button>
      )}
      <button 
        onClick={onAddCategory}
        data-focus-index={1}
        className="px-6 py-2.5 border-2 border-slate-200 dark:border-gray-800 text-slate-600 dark:text-gray-300 rounded-full font-bold active:scale-95 transition-all hover:bg-slate-100 dark:hover:bg-gray-800 flex items-center gap-2"
      >
        <FolderPlus className="w-4 h-4" /> Add Category
      </button>
    </div>
  </div>
);

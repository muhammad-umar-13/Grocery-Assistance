import React from 'react';
import { Check, Trash2, Minus, Plus, Heart } from 'lucide-react';
import { ShoppingItem } from '../types';
import { motion } from 'motion/react';

interface ItemCardProps {
  item: ShoppingItem;
  onToggle?: (id: string, completed: boolean) => void;
  onToggleNeeded?: (id: string, needed: boolean) => void;
  onDelete: (id: string) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onToggleFavorite?: (id: string, favorite: boolean) => void;
  showQty?: boolean;
  focusIndex?: number;
}

const getCategoryColor = (category: string) => {
  const colors: Record<string, string> = {
    'Vegetables': 'bg-green-500',
    'Fruits': 'bg-orange-500',
    'Dairy': 'bg-blue-400',
    'Meat': 'bg-red-500',
    'Bakery': 'bg-amber-600',
    'Pantry': 'bg-yellow-600',
    'Spices': 'bg-rose-700',
    'Lentils': 'bg-orange-700',
    'Frozen': 'bg-cyan-500',
    'Cleaning': 'bg-indigo-400',
    'Personal Care': 'bg-pink-400',
    'Medicine': 'bg-emerald-700',
  };
  return colors[category] || 'bg-slate-400';
};

export const ItemCard: React.FC<ItemCardProps> = ({ 
  item, onToggle, onToggleNeeded, onDelete, onUpdateQty, onToggleFavorite, showQty = true, focusIndex
}) => {
  const accentColor = getCategoryColor(item.category);
  const isVisualComplete = !!onToggle && item.isCompleted;

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.98 }}
      tabIndex={focusIndex !== undefined ? 0 : undefined}
      data-focus-index={focusIndex}
      className={`relative flex items-center gap-4 bg-white dark:bg-gray-900/80 p-4 pl-6 rounded-2xl border border-slate-100 dark:border-gray-800 shadow-sm hover:shadow-md dark:shadow-none transition-all overflow-hidden ${
        isVisualComplete ? 'opacity-40' : 'hover:border-emerald-500/30 backdrop-blur-sm'
      }`}
    >
      {/* Category Accent Strip */}
      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${accentColor} opacity-70`} />

      {/* Primary Action Button */}
      {onToggle && (
        <button 
          onClick={() => onToggle(item.id, !item.isCompleted)}
          className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all ${
            item.isCompleted 
               ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-600/30' 
               : 'border-slate-200 dark:border-gray-700 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
          }`}
        >
          {item.isCompleted && <Check className="w-5 h-5 stroke-[3]" />}
        </button>
      )}

      {onToggleNeeded && (
        <button 
          onClick={() => onToggleNeeded(item.id, !item.isNeeded)}
          className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all ${
            item.isNeeded 
              ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/30' 
              : 'border-slate-200 dark:border-gray-700 hover:border-emerald-500 text-emerald-600 dark:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
          }`}
        >
          {item.isNeeded ? <Check className="w-5 h-5 stroke-[3]" /> : <Plus className="w-5 h-5" />}
        </button>
      )}

      <div className="flex-grow min-w-0 flex flex-col justify-center h-full">
        {item.urduName ? (
          <div className="flex items-center gap-2 flex-wrap py-0.5">
            <h3 className={`text-[22px] font-bold UrduFont text-emerald-900 dark:text-emerald-400 leading-none ${isVisualComplete ? 'line-through text-slate-400 dark:text-gray-600' : ''}`}>
              {item.urduName}
            </h3>
            <span className={`text-[10px] text-slate-400 dark:text-gray-500 font-bold uppercase tracking-widest truncate mt-1 ${isVisualComplete ? 'line-through text-slate-300 dark:text-gray-600' : ''}`}>
              {item.name}
            </span>
          </div>
        ) : (
          <h3 className={`text-base font-bold text-slate-800 dark:text-gray-100 truncate py-1 ${isVisualComplete ? 'line-through text-slate-400 dark:text-gray-600' : ''}`}>
            {item.name}
          </h3>
        )}
        {item.notes && !item.urduName && (
          <p className="text-[10px] text-slate-400 dark:text-gray-400 italic truncate">{item.notes}</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        {onToggleFavorite && (
          <button 
            onClick={() => onToggleFavorite(item.id, !item.isFavorite)}
            className={`p-2.5 rounded-xl transition-all ${
              item.isFavorite 
                ? 'text-rose-500 bg-rose-50 dark:bg-rose-500/10' 
                : 'text-slate-300 dark:text-gray-600 hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-400/10'
            }`}
          >
            <Heart className={`w-5 h-5 ${item.isFavorite ? 'fill-current' : ''}`} />
          </button>
        )}

        {(showQty && !isVisualComplete) && (
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-gray-800/50 rounded-xl p-1 border border-slate-100 dark:border-gray-800">
            <button 
              onClick={() => onUpdateQty(item.id, -1)}
              className="p-1.5 text-slate-400 dark:text-gray-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-all"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="min-w-[1.5rem] text-center text-sm font-bold text-slate-700 dark:text-gray-200">{item.quantity}</span>
            <button 
              onClick={() => onUpdateQty(item.id, 1)}
              className="p-1.5 text-emerald-600 dark:text-emerald-400 hover:bg-white dark:hover:bg-gray-700 rounded-lg transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {(isVisualComplete || (!onToggle && !onToggleNeeded && !onToggleFavorite)) && (
          <button 
            onClick={() => onDelete(item.id)}
            className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}

      </div>
    </motion.div>
  );
};


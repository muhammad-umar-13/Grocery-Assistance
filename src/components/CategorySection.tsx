import React from 'react';
import { ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingItem } from '../types';
import { ItemCard } from './ItemCard';

interface CategorySectionProps {
  category: string;
  items: ShoppingItem[];
  isExpanded: boolean;
  onToggleExpand: () => void;
  onAddItem: (category: string) => void;
  onToggle?: (id: string, completed: boolean) => void;
  onToggleNeeded?: (id: string, needed: boolean) => void;
  onDelete: (id: string) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onToggleFavorite?: (id: string, favorite: boolean) => void;
  showQty?: boolean;
  baseFocusIndex?: number;
}

export const CategorySection: React.FC<CategorySectionProps> = ({
  category,
  items,
  isExpanded,
  onToggleExpand,
  onAddItem,
  onToggle,
  onToggleNeeded,
  onDelete,
  onUpdateQty,
  onToggleFavorite,
  showQty,
  baseFocusIndex = 0
}) => {
  return (
    <section className="bg-white dark:bg-gray-900/50 rounded-2xl border border-slate-100 dark:border-gray-800 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center pr-2">
        <button 
          onClick={onToggleExpand}
          data-focus-index={baseFocusIndex}
          className="flex-grow flex items-center justify-between p-4 sm:p-6 hover:bg-slate-50 dark:hover:bg-gray-800/50 transition-colors text-left rounded-[2rem] m-1"
        >
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
              isExpanded ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-500/30' : 'bg-emerald-50 dark:bg-gray-800 text-emerald-600 dark:text-emerald-500'
            }`}>
              {isExpanded ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
            </div>
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-800 dark:text-gray-100 leading-none">
                {category}
              </h2>
              <p className="text-xs text-slate-400 dark:text-gray-500 font-bold uppercase tracking-widest mt-2">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </p>
            </div>
          </div>
        </button>
        
        <button 
          onClick={() => onAddItem(category)}
          data-focus-index={baseFocusIndex + 1}
          className="p-3 mr-4 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-500 rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-900/50 active:scale-90 transition-all"
          title={`Add item to ${category}`}
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
      
      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6 pt-2">
              {items.map((item, index) => (
                <ItemCard 
                  key={item.id} 
                  item={item} 
                  onToggle={onToggle}
                  onToggleNeeded={onToggleNeeded}
                  onDelete={onDelete}
                  onUpdateQty={onUpdateQty}
                  onToggleFavorite={onToggleFavorite}
                  showQty={showQty}
                  focusIndex={baseFocusIndex + 10 + index}
                />
              ))}
              {items.length === 0 && (
                <div className="col-span-full py-8 text-center border-2 border-dashed border-slate-100 dark:border-gray-800 rounded-2xl">
                  <p className="text-xs text-slate-400 dark:text-gray-500 font-medium">No items in this category yet</p>
                  <button 
                    onClick={() => onAddItem(category)}
                    className="mt-2 text-emerald-600 dark:text-emerald-500 text-xs font-bold hover:underline rounded px-1"
                  >
                    + Add First Item
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

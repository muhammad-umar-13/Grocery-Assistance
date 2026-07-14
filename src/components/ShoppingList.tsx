import React, { useState, useMemo, useEffect } from 'react';
import { ShoppingItem, CATEGORIES } from '../types';
import { ItemCard } from './ItemCard';
import { FolderPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AddItemDialog } from './AddItemDialog';
import { CategorySection } from './CategorySection';
import { EmptyListState } from './EmptyListState';
import { useFocusManager } from '../hooks/useFocusManager';

interface ShoppingListProps {
  items: ShoppingItem[];
  onToggle?: (id: string, completed: boolean) => void;
  onToggleNeeded?: (id: string, needed: boolean) => void;
  onDelete: (id: string) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onToggleFavorite?: (id: string, favorite: boolean) => void;
  onSeed?: () => void;
  onAdd?: (name: string, category: string, quantity: number, notes: string, urduName?: string) => void;
  showQty?: boolean;
  isGrouped?: boolean;
}

export function ShoppingList({ 
  items, 
  onToggle, 
  onToggleNeeded, 
  onDelete, 
  onUpdateQty, 
  onToggleFavorite, 
  onSeed,
  onAdd,
  showQty = true,
  isGrouped = true
}: ShoppingListProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [addItemCategory, setAddItemCategory] = useState<string | null>(null);
  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);

  useEffect(() => {
    if (isAddingNewCategory || addItemCategory) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => document.body.classList.remove('modal-open');
  }, [isAddingNewCategory, addItemCategory]);

  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, ShoppingItem[]>);

  const allCategories = Array.from(new Set([...CATEGORIES, ...Object.keys(groupedItems)]));

  if (items.length === 0) {
    return <EmptyListState onSeed={onSeed} onAddCategory={() => setIsAddingNewCategory(true)} />;
  }

  return (
    <div className="space-y-8 pb-40 px-4 sm:px-12 w-full mx-auto">
      {isGrouped && onAdd && (
        <div className="flex justify-end mb-6 px-4">
          <button 
            onClick={() => setIsAddingNewCategory(true)}
            className="flex items-center gap-3 px-6 py-3 bg-white dark:bg-gray-900 border-2 border-slate-100 dark:border-gray-800 rounded-2xl text-sm font-bold text-emerald-600 dark:text-emerald-500 shadow-sm hover:shadow-lg active:scale-95 transition-all"
          >
            <FolderPlus className="w-5 h-5" />
            Add Category
          </button>
        </div>
      )}

      {!isGrouped ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 px-2">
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
              focusIndex={index}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 items-start">
          {allCategories.map((category, catIdx) => {
            const categoryItems = groupedItems[category] || [];
            if (categoryItems.length === 0 && !allCategories.includes(category)) return null;
            if (categoryItems.length === 0 && CATEGORIES.includes(category as any) && category !== 'Other') return null;

            // We'll give category headers a focus index too if needed, 
            // but for now let's focus on the sections and cards.
            return (
              <CategorySection 
                key={category}
                category={category}
                items={categoryItems}
                isExpanded={expandedCategory === category}
                onToggleExpand={() => setExpandedCategory(expandedCategory === category ? null : category)}
                onAddItem={setAddItemCategory}
                onToggle={onToggle}
                onToggleNeeded={onToggleNeeded}
                onDelete={onDelete}
                onUpdateQty={onUpdateQty}
                onToggleFavorite={onToggleFavorite}
                showQty={showQty}
                baseFocusIndex={catIdx * 100} // Give each section a range
              />
            );
          })}
        </div>
      )}

      {onSeed && (
        <div className="pt-12 pb-10 flex flex-col items-center gap-4">
          <p className="text-[10px] text-slate-400 dark:text-gray-500 font-bold uppercase tracking-[0.2em]">Maintenance</p>
          <button 
            onClick={onSeed}
            className="px-8 py-3 border-2 border-slate-100 dark:border-gray-800 text-emerald-600 dark:text-emerald-500 rounded-full text-sm font-bold hover:bg-emerald-50 dark:hover:bg-gray-900 active:scale-95 transition-all"
          >
            Seed Popular Items (with Urdu)
          </button>
        </div>
      )}

      <AddItemDialog 
        isOpen={!!addItemCategory} 
        onClose={() => setAddItemCategory(null)} 
        onAdd={onAdd || (() => {})} 
        initialCategory={addItemCategory || undefined}
      />

      <AnimatePresence>
        {isAddingNewCategory && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-900 w-full max-w-sm rounded-3xl p-8 shadow-2xl border border-slate-100 dark:border-gray-800 focus-modal"
            >
              <h2 className="font-display font-bold text-2xl text-slate-800 dark:text-gray-100 mb-2">New Category</h2>
              <p className="text-sm text-slate-500 dark:text-gray-400 mb-8">Type a name for your custom section.</p>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const catName = formData.get('categoryName') as string;
                if (catName) {
                  setAddItemCategory(catName);
                  setIsAddingNewCategory(false);
                }
              }}>
                <input 
                  autoFocus
                  name="categoryName"
                  type="text"
                  data-focus-index={1}
                  placeholder="e.g. Household, Frozen..."
                  className="w-full px-5 py-4 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-2xl text-slate-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-emerald-500 mb-8 font-medium"
                />
                <div className="flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setIsAddingNewCategory(false)}
                    data-focus-index={2}
                    className="flex-grow py-4 bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-400 font-bold rounded-2xl active:scale-95 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    data-focus-index={3}
                    className="flex-grow py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/20 active:scale-95 transition-all"
                  >
                    Create
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { ShoppingList } from '../ShoppingList';
import { Heart } from 'lucide-react';
import { motion } from 'motion/react';

export function FavoritesTab({ favoriteItems, toggleNeeded, deleteItem, updateQuantity, handleToggleFavorite }: any) {
  return (
    <div className="flex flex-col gap-12 py-8 sm:py-12 pb-48">
      <div className="px-8 sm:px-16 w-full">
        <div className="flex items-center gap-5">
          <div className="w-2 h-10 bg-rose-500 rounded-full" />
          <h2 className="text-4xl sm:text-5xl font-display font-bold text-slate-800 dark:text-gray-100 flex items-baseline gap-4">
            Family Favorites
            <span className="text-sm font-bold bg-rose-50 dark:bg-rose-900/20 px-4 py-1.5 rounded-full text-rose-600 dark:text-rose-400">
              {favoriteItems.length}
            </span>
          </h2>
        </div>
        <p className="text-base text-slate-400 dark:text-gray-500 font-medium mt-4 max-w-3xl leading-relaxed">
          Quick-access list for things you buy frequently. Click the plus to add them to your active cart.
        </p>
      </div>
      
      {favoriteItems.length > 0 ? (
        <ShoppingList 
          items={favoriteItems} 
          onToggleNeeded={toggleNeeded} 
          onDelete={deleteItem} 
          onUpdateQty={updateQuantity} 
          onToggleFavorite={handleToggleFavorite} 
          isGrouped={false} 
          showQty={false} 
        />
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col items-center justify-center py-32 px-12 text-center w-full bg-white dark:bg-gray-900/50 rounded-[3rem] border-4 border-dashed border-slate-100 dark:border-gray-800 mx-auto max-w-[90vw]"
        >
          <div className="w-20 h-20 bg-rose-50 dark:bg-rose-900/20 rounded-full flex items-center justify-center mb-6 text-rose-500">
            <Heart className="w-10 h-10 fill-current" />
          </div>
          <p className="text-slate-800 dark:text-gray-200 font-bold text-lg">No favorites yet</p>
          <p className="text-slate-400 dark:text-gray-500 text-sm mt-2">Go to the Master Catalog and heart some items!</p>
        </motion.div>
      )}
    </div>
  );
}

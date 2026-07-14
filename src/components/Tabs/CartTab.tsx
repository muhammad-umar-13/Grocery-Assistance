import { ShoppingList } from '../ShoppingList';
import { Share2 } from 'lucide-react';
import { motion } from 'motion/react';

export function CartTab({ cartItems, shareCart, toggleComplete, deleteItem, updateQuantity }: any) {
  return (
    <div className="flex flex-col gap-12 py-8 sm:py-12 pb-48">
      <div className="px-8 sm:px-16 w-full flex items-center justify-between">
        <div>
          <div className="flex items-center gap-5">
            <div className="w-2 h-10 bg-blue-500 rounded-full" />
            <h2 className="text-4xl sm:text-5xl font-display font-bold text-slate-800 dark:text-gray-100 flex items-baseline gap-4">
              Active Cart
              <span className="text-sm font-bold bg-blue-50 dark:bg-blue-900/20 px-4 py-1.5 rounded-full text-blue-600 dark:text-blue-400">
                {cartItems.length}
              </span>
            </h2>
          </div>
          <p className="text-base text-slate-400 dark:text-gray-500 font-medium mt-4 max-w-3xl leading-relaxed">
            Your shopping list for today. Check items off as you put them in your real-world basket.
          </p>
        </div>
        <button 
          onClick={shareCart}
          data-focus-index={-200}
          className="p-5 bg-emerald-600 text-white rounded-3xl hover:bg-emerald-700 shadow-xl shadow-emerald-600/20 transition-all active:scale-95 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none"
          title="Share list"
        >
          <Share2 className="w-8 h-8" />
        </button>
      </div>
      
      {cartItems.length > 0 ? (
        <ShoppingList 
          items={cartItems} 
          onToggle={toggleComplete} 
          onDelete={deleteItem} 
          onUpdateQty={updateQuantity} 
          isGrouped={false} 
        />
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col items-center justify-center py-24 px-10 text-center max-w-7xl mx-auto w-full bg-white dark:bg-gray-900/50 rounded-3xl border border-dashed border-slate-200 dark:border-gray-800"
        >
          <div className="w-20 h-20 bg-slate-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6 text-4xl">🛒</div>
          <p className="text-slate-800 dark:text-gray-200 font-bold text-lg">Your cart is empty</p>
          <p className="text-slate-400 dark:text-gray-500 text-sm mt-2">Add items from Favorites or Master Catalog.</p>
        </motion.div>
      )}
    </div>
  );
}

import { motion, AnimatePresence } from 'motion/react';
import { ListTab } from './Tabs/ListTab';
import { FavoritesTab } from './Tabs/FavoritesTab';
import { CartTab } from './Tabs/CartTab';

export function MainScreen({ 
  activeTab, direction, items, favoriteItems, cartItems, 
  deleteItem, updateQuantity, handleToggleFavorite, seedData, addItem,
  toggleNeeded, toggleComplete, shareCart 
}: any) {
  return (
    <main className="flex-grow pt-6 overflow-hidden relative">
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <motion.div
          key={activeTab}
          custom={direction}
          initial={{ x: direction * 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -direction * 50, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
          className="w-full"
        >
          {activeTab === 'list' && (
            <ListTab 
              items={items} 
              deleteItem={deleteItem} 
              updateQuantity={updateQuantity} 
              handleToggleFavorite={handleToggleFavorite} 
              seedData={seedData} 
              addItem={addItem} 
            />
          )}

          {activeTab === 'favorites' && (
            <FavoritesTab 
              favoriteItems={favoriteItems} 
              toggleNeeded={toggleNeeded} 
              deleteItem={deleteItem} 
              updateQuantity={updateQuantity} 
              handleToggleFavorite={handleToggleFavorite} 
            />
          )}

          {activeTab === 'cart' && (
            <CartTab 
              cartItems={cartItems} 
              shareCart={shareCart} 
              toggleComplete={toggleComplete} 
              deleteItem={deleteItem} 
              updateQuantity={updateQuantity} 
            />
          )}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

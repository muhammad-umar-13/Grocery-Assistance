import { ShoppingList } from '../ShoppingList';

export function ListTab({ items, deleteItem, updateQuantity, handleToggleFavorite, seedData, addItem }: any) {
  return (
    <div className="flex flex-col gap-10 py-8 sm:py-12">
      <div className="px-8 sm:px-16 w-full">
        <div className="flex items-center gap-5">
          <div className="w-2 h-10 bg-emerald-500 rounded-full" />
          <h2 className="text-4xl sm:text-5xl font-display font-bold text-slate-800 dark:text-gray-100 flex items-baseline gap-4">
            Master Catalog
            <span className="text-sm font-bold bg-slate-100 dark:bg-gray-800 px-4 py-1.5 rounded-full text-slate-500 dark:text-gray-400">
              {items.length}
            </span>
          </h2>
        </div>
        <p className="text-base text-slate-400 dark:text-gray-500 font-medium mt-4 max-w-3xl leading-relaxed">
          The ultimate inventory of everything your family buys. Mark items as favorites to quickly find them later.
        </p>
      </div>
      <ShoppingList 
        items={items} 
        onDelete={deleteItem} 
        onUpdateQty={updateQuantity} 
        onToggleFavorite={handleToggleFavorite} 
        onSeed={seedData} 
        onAdd={addItem} 
        showQty={false} 
      />
    </div>
  );
}

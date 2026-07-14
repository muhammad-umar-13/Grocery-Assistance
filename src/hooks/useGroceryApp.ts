import { useState, useEffect } from 'react';
import { 
  collection, query, where, onSnapshot, addDoc, 
  updateDoc, deleteDoc, doc, serverTimestamp, getDocs, writeBatch
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ShoppingItem, Category, Family, AppUser } from '../types';
import { SEED_GROCERIES } from '../data/seedItems';
import { sendNotification } from './useNotifications';

export function useGroceryApp(user: AppUser | null) {
  const [items, setItems] = useState<ShoppingItem[]>(() => {
    const cached = localStorage.getItem('grocery_items_cache');
    return cached ? JSON.parse(cached) : [];
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.familyId) {
      setItems([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'items'),
      where('familyId', '==', user.familyId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newItems = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ShoppingItem[];
      const sorted = newItems.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setItems(sorted);
      localStorage.setItem('grocery_items_cache', JSON.stringify(sorted));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.familyId]);

  useEffect(() => {
    if (!user?.familyId || loading || items.length === 0) return;
    
    // Auto-repair missing Urdu names if we find a match
    const itemsToRepair = items.filter(i => !i.urduName);
    if (itemsToRepair.length > 0) {
      const batch = writeBatch(db);
      let repairCount = 0;
      
      itemsToRepair.forEach(item => {
        const match = SEED_GROCERIES.find(s => s.name.toLowerCase() === item.name.toLowerCase());
        if (match) {
          batch.update(doc(db, 'items', item.id), { urduName: match.urduName });
          repairCount++;
        }
      });
      
      if (repairCount > 0) {
        batch.commit().catch(e => console.error("Repair failed:", e));
      }
    }
  }, [items, user?.familyId, loading]);

  const seedData = async () => {
    if (!user?.familyId) return;
    
    const batch = writeBatch(db);
    const existingNames = new Set(items.map(i => i.name.toLowerCase()));
    
    let opCount = 0;
    // Repair existing items missing Urdu names
    items.forEach(item => {
      if (!item.urduName) {
        const match = SEED_GROCERIES.find(s => s.name.toLowerCase() === item.name.toLowerCase());
        if (match) {
          batch.update(doc(db, 'items', item.id), { urduName: match.urduName });
          opCount++;
        }
      }
    });

    let addedCount = 0;
    SEED_GROCERIES.forEach(seed => {
      if (!existingNames.has(seed.name.toLowerCase())) {
        const newDocRef = doc(collection(db, 'items'));
        batch.set(newDocRef, {
          familyId: user.familyId,
          name: seed.name,
          urduName: seed.urduName,
          category: seed.category,
          quantity: 1,
          notes: 'Auto-seeded',
          isCompleted: false,
          addedBy: user.uid,
          addedByName: user.displayName,
          createdAt: serverTimestamp()
        });
        addedCount++;
        opCount++;
      }
    });

    if (opCount > 0) {
      await batch.commit();
      alert(`Updated/Added ${opCount} items with Urdu translations!`);
    } else {
      alert("All current items already have Urdu names and list is up to date.");
    }
  };

  const addItem = async (name: string, category: Category, quantity: number = 1, notes: string = "", urduName?: string) => {
    if (!user?.familyId) return;

    const existing = items.find(i => i.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      return;
    }

    // Optimistic UI update
    const tempId = Math.random().toString(36).substring(7);
    const newItem: ShoppingItem = {
      id: tempId,
      familyId: user.familyId,
      name,
      urduName,
      category,
      quantity,
      notes,
      isCompleted: false,
      addedBy: user.uid,
      addedByName: user.displayName,
      createdAt: { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 } as any
    };
    setItems(prev => [newItem, ...prev]);

    try {
      await addDoc(collection(db, 'items'), {
        familyId: user.familyId,
        name,
        urduName,
        category,
        quantity,
        notes,
        isCompleted: false,
        addedBy: user.uid,
        addedByName: user.displayName,
        createdAt: serverTimestamp()
      });
      
      // Send notification
      sendNotification(
        user.familyId, 
        `${user.displayName} added an item`, 
        `${name}${urduName ? ` (${urduName})` : ''} was added to the list.`,
        'item_added',
        user.uid
      );
    } catch (error) {
      setItems(prev => prev.filter(i => i.id !== tempId));
      console.error("Failed to add item:", error);
    }
  };

  const toggleComplete = async (itemId: string, completed: boolean) => {
    // Optimistic UI
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, isCompleted: completed, isNeeded: !completed } : i));

    try {
      const itemRef = doc(db, 'items', itemId);
      await updateDoc(itemRef, {
        isCompleted: completed,
        isNeeded: !completed,
        completedAt: completed ? serverTimestamp() : null
      });
      
      const item = items.find(i => i.id === itemId);
      if (completed && item && user?.familyId) {
        sendNotification(
          user.familyId,
          `${user.displayName} checked off an item`,
          `${item.name} was completed.`,
          'item_completed',
          user.uid
        );
      }
    } catch (error) {
      console.error("Failed to toggle item:", error);
    }
  };

  const toggleNeeded = async (itemId: string, isNeeded: boolean) => {
    // Optimistic UI
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, isNeeded, isCompleted: false } : i));

    try {
      await updateDoc(doc(db, 'items', itemId), { 
        isNeeded,
        isCompleted: false 
      });
      
      const item = items.find(i => i.id === itemId);
      if (isNeeded && item && user?.familyId) {
        sendNotification(
          user.familyId,
          `${user.displayName} needs an item`,
          `${item.name} was added to the To Buy list.`,
          'item_added',
          user.uid
        );
      }
    } catch (error) {
      console.error("Failed to toggle needed:", error);
    }
  };

  const updateQuantity = async (itemId: string, delta: number) => {
    // Optimistic UI
    setItems(prev => prev.map(i => {
      if (i.id === itemId) {
        return { ...i, quantity: Math.max(1, i.quantity + delta) };
      }
      return i;
    }));

    try {
      const item = items.find(i => i.id === itemId);
      if (!item) return;
      const newQty = Math.max(1, item.quantity + delta);
      await updateDoc(doc(db, 'items', itemId), { quantity: newQty });
    } catch (error) {
      console.error("Failed to update quantity:", error);
    }
  };

  const deleteItem = async (itemId: string) => {
    await deleteDoc(doc(db, 'items', itemId));
  };

  const toggleFavorite = async (itemId: string, isFavorite: boolean) => {
    // Optimistic UI
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, isFavorite } : i));

    try {
      await updateDoc(doc(db, 'items', itemId), { isFavorite });
    } catch (error) {
      console.error("Failed to toggle favorite:", error);
    }
  };

  return { items, loading, addItem, toggleComplete, toggleNeeded, updateQuantity, deleteItem, seedData, toggleFavorite };
}

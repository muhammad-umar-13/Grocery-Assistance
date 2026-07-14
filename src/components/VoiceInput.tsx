import { Plus } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'motion/react';
import { AddItemDialog } from './AddItemDialog';
import { Category } from '../types';

interface VoiceInputProps {
  onAdd: (name: string, category: Category, quantity: number, notes: string, urduName?: string) => void;
}

export function VoiceInput({ onAdd }: VoiceInputProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);

  return (
    <>
      <div className="fixed right-6 bottom-24 flex flex-col items-end gap-4 z-40">
        <button 
          onClick={() => setIsAddOpen(true)}
          className="w-16 h-16 rounded-full bg-emerald-600 text-white shadow-xl flex items-center justify-center active:scale-90 transition-transform duration-200 hover:bg-emerald-700 relative group"
          title="Add Item Manually"
        >
          <Plus className="w-8 h-8" />
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0, 0.5, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 rounded-full bg-emerald-400"
          />
        </button>
      </div>

      <AddItemDialog 
        isOpen={isAddOpen} 
        onClose={() => setIsAddOpen(false)} 
        onAdd={onAdd} 
      />
    </>
  );
}

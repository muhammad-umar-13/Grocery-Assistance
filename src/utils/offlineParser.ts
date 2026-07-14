import { Category } from '../types';

export interface ParsedItem {
  name: string;
  urduName: string;
  category: Category;
  quantity: number;
  notes: string;
}

const COMMON_ITEMS: Record<string, { cat: Category; urdu: string }> = {
  'milk': { cat: 'Dairy', urdu: 'دودھ' },
  'egg': { cat: 'Dairy', urdu: 'انڈے' },
  'cheese': { cat: 'Dairy', urdu: 'پنیر' },
  'yogurt': { cat: 'Dairy', urdu: 'دہی' },
  'butter': { cat: 'Dairy', urdu: 'مکھن' },
  'apple': { cat: 'Fruits', urdu: 'سیب' },
  'banana': { cat: 'Fruits', urdu: 'کیلا' },
  'tomato': { cat: 'Vegetables', urdu: 'ٹماٹر' },
  'orange': { cat: 'Fruits', urdu: 'مالٹا' },
  'onion': { cat: 'Vegetables', urdu: 'پیاز' },
  'potato': { cat: 'Vegetables', urdu: 'آلو' },
  'bread': { cat: 'Bakery', urdu: 'روٹی' },
  'bun': { cat: 'Bakery', urdu: 'بن' },
  'cake': { cat: 'Bakery', urdu: 'کیک' },
  'chicken': { cat: 'Meat', urdu: 'مرغی' },
  'beef': { cat: 'Meat', urdu: 'گائے کا گوشت' },
  'mutton': { cat: 'Meat', urdu: 'بکرے کا گوشت' },
  'fish': { cat: 'Meat', urdu: 'مچھلی' },
  'soap': { cat: 'Cleaning', urdu: 'صابن' },
  'shampoo': { cat: 'Personal Care', urdu: 'شیمپو' },
  'detergent': { cat: 'Cleaning', urdu: 'سرف' }
};

export function parseOffline(text: string): ParsedItem {
  const cleanText = text.toLowerCase().trim();
  
  // Basic quantity detection
  const qtyMatch = cleanText.match(/^(\d+|one|two|three|four|five)\s+(.+)/);
  let quantity = 1;
  let name = cleanText;

  if (qtyMatch) {
    const qtyStr = qtyMatch[1];
    name = qtyMatch[2];
    
    if (!isNaN(parseInt(qtyStr))) {
      quantity = parseInt(qtyStr);
    } else {
      const words: Record<string, number> = { 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5 };
      quantity = words[qtyStr] || 1;
    }
  }

  // Basic category & urdu detection
  let category: Category = 'Other';
  let urduName = name; // Default to name if no translation

  for (const [item, data] of Object.entries(COMMON_ITEMS)) {
    if (name.includes(item)) {
      category = data.cat;
      urduName = data.urdu;
      break;
    }
  }

  // Capitalize name
  name = name.charAt(0).toUpperCase() + name.slice(1);

  return { name, urduName, category, quantity, notes: '' };
}

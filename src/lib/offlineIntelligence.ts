
export interface OfflineCommandResult {
  action: 'add' | 'update_needed' | 'update_favorite' | 'ask_favorite' | 'nav' | 'none';
  itemName: string;
  isNeeded?: boolean;
  isFavorite?: boolean;
  quantity?: number;
  unit?: string;
  category?: string;
  targetTab?: string;
}

const CATEGORIES_MAP: Record<string, string[]> = {
  'Vegetables': ['onion', 'potato', 'tomato', 'piyaz', 'aloo', 'tamatar', 'sabzi', 'ginger', 'garlic', 'adrak', 'lehsun', 'mirch', 'dhaniya', 'podina', 'kheera', 'gajar', 'mooli'],
  'Fruits': ['apple', 'banana', 'mango', 'seb', 'kela', 'aam', 'fruit', 'orange', 'malta', 'kinnow', 'amrood', 'nashpati', 'angoor'],
  'Dairy': ['milk', 'egg', 'cheese', 'yogurt', 'doodh', 'anda', 'ande', 'dahi', 'makhun', 'butter', 'ghee', 'cream', 'khoya'],
  'Meat': ['chicken', 'beef', 'mutton', 'fish', 'gosht', 'machli', 'murghi', 'keema', 'qima', 'qeema'],
  'Bakery': ['bread', 'bun', 'cake', 'biscuit', 'rusk', 'pappa', 'double roti'],
  'Pantry': ['oil', 'sugar', 'salt', 'flour', 'rice', 'dal', 'daal', 'atta', 'cheeni', 'namak', 'tel', 'tail', 'chawal', 'haldi', 'zeera', 'elaichi', 'masala'],
  'Beverages': ['tea', 'coffee', 'juice', 'water', 'chai', 'pani', 'cold drink', 'sharbat', 'doodh patti'],
  'Household': ['soap', 'detergent', 'surf', 'shampoo', 'tissue', 'sabun', 'phenyl', 'harpic', 'mop'],
};

function guessCategory(name: string): string {
  const lowName = name.toLowerCase();
  for (const [cat, keywords] of Object.entries(CATEGORIES_MAP)) {
    if (keywords.some(k => lowName.includes(k))) return cat;
  }
  return 'Pantry';
}

function extractQuantity(text: string): { quantity: number; unit: string; remaining: string } {
  const qtyPattern = /(\d+)\s*(kg|kilo|gram|g|packet|ltr|liter|litre|dozen|dozan|db)?/i;
  const match = text.match(qtyPattern);
  if (match) {
    return {
      quantity: parseInt(match[1]),
      unit: match[2] || '',
      remaining: text.replace(match[0], '').trim()
    };
  }
  
  // Roman Urdu number words
  const urduNumbers: Record<string, number> = { 'ek': 1, 'do': 2, 'teen': 3, 'char': 4, 'paanch': 5 };
  for (const [word, num] of Object.entries(urduNumbers)) {
    if (text.toLowerCase().includes(word)) {
      return { quantity: num, unit: '', remaining: text.toLowerCase().replace(word, '').trim() };
    }
  }

  return { quantity: 1, unit: '', remaining: text };
}

export function processOfflineCommand(text: string, currentItems: any[]): OfflineCommandResult {
  const normalized = text.toLowerCase().trim();
  if (normalized.length < 2) return { action: 'none', itemName: '' };

  // Navigation Patterns
  const navPatterns = {
    favorites: [/favorites/i, /favourite/i, /pasandida/i, /like list/i],
    buyList: [/buy list/i, /shopping list/i, /grocery list/i, /lani hai/i, /sauda/i],
    categories: [/categories/i, /groups/i, /sabzi/i, /phal/i, /items type/i],
    home: [/home/i, /main/i, /back/i, /shuru/i]
  };

  if (normalized.includes('go to') || normalized.includes('show') || normalized.includes('kholo') || normalized.includes('dikhao') || normalized.includes('navigate')) {
    if (navPatterns.favorites.some(p => p.test(normalized))) return { action: 'nav', itemName: '', targetTab: 'favorites' };
    if (navPatterns.buyList.some(p => p.test(normalized))) return { action: 'nav', itemName: '', targetTab: 'list' };
    if (navPatterns.categories.some(p => p.test(normalized))) return { action: 'nav', itemName: '', targetTab: 'categories' };
    if (navPatterns.home.some(p => p.test(normalized))) return { action: 'nav', itemName: '', targetTab: 'items' };
  }

  const patterns = {
    add: [/add (.*)/i, /le ao (.*)/i, /liya (.*)/i, /purchase (.*)/i, /put (.*) on list/i, /likho (.*)/i, /lao (.*)/i, /mangwao (.*)/i],
    finished: [/(.*) khatam ho gy/i, /(.*) khatam ho gayi/i, /(.*) khatam hai/i, /(.*) is finished/i, /no more (.*)/i, /out of (.*)/i, /(.*) muka gya/i, /(.*) nahi hai/i],
    needed: [/ye (.*) bhi lani hai/i, /ye (.*) bhi lana hai/i, /bring (.*)/i, /need (.*)/i, /get (.*)/i, /buy (.*)/i, /(.*) chahiye/i, /(.*) chaiye/i, /(.*) lazmi lana/i],
    favorite: [/mark (.*) as favorite/i, /(.*) favorite hai/i, /i love (.*)/i, /(.*) is my favorite/i, /(.*) pasand hai/i, /(.*) hamesha lani/i]
  };

  const findItem = (name: string) => {
    const lowName = name.toLowerCase();
    // Try exact or contains
    return currentItems.find(item => 
      item.name.toLowerCase() === lowName || 
      item.name.toLowerCase().includes(lowName) ||
      (item.urduName && item.urduName.toLowerCase().includes(lowName))
    );
  };

  // 1. Check for "Finished" or "Needed"
  for (const pattern of [...patterns.finished, ...patterns.needed]) {
    const match = normalized.match(pattern);
    if (match) {
      const { quantity, unit, remaining } = extractQuantity(match[1]);
      const existing = findItem(remaining);

      if (existing) {
        return { 
          action: 'update_needed', 
          itemName: existing.name, 
          isNeeded: true,
          quantity 
        };
      }
      return { 
        action: 'add', 
        itemName: remaining, 
        isNeeded: true, 
        quantity, 
        unit,
        category: guessCategory(remaining)
      };
    }
  }

  // 2. Check for "Favorite"
  for (const pattern of patterns.favorite) {
    const match = normalized.match(pattern);
    if (match) {
      const existing = findItem(match[1].trim());
      return { 
        action: 'update_favorite', 
        itemName: existing ? existing.name : match[1].trim(), 
        isFavorite: true 
      };
    }
  }

  // 3. Simple Add (Generic Fallback)
  if (normalized.split(' ').length <= 3) {
    const { quantity, unit, remaining } = extractQuantity(normalized);
    const existing = findItem(remaining);
    if (existing) return { action: 'update_needed', itemName: existing.name, isNeeded: true, quantity };
    if (remaining.length > 2) {
      return { action: 'add', itemName: remaining, isNeeded: true, quantity, unit, category: guessCategory(remaining) };
    }
  }

  return { action: 'none', itemName: '' };
}

export type UserRole = 'owner' | 'member';

export interface Family {
  id: string;
  familyCode: string;
  ownerId: string;
  name: string;
  createdAt: any;
  settings?: {
    systemPrompt?: string;
    geminiApiKey?: string;
  };
}

export interface AppUser {
  uid: string;
  displayName: string;
  familyId: string | null;
  role: UserRole | null;
  joinedAt: any;
}

export interface ShoppingItem {
  id: string;
  familyId: string;
  name: string;
  urduName?: string;
  category: string;
  notes?: string;
  quantity: number;
  unit?: string;
  isCompleted: boolean;
  isFavorite?: boolean;
  isNeeded?: boolean;
  addedBy: string;
  addedByName: string;
  createdAt: any;
  completedAt?: any;
}

export interface JoinRequest {
  id: string;
  familyId: string;
  userId: string;
  displayName: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: any;
}

export interface AppNotification {
  id: string;
  familyId: string;
  type: 'item_added' | 'item_completed' | 'support_message' | 'system';
  title: string;
  message: string;
  userId?: string;
  readBy: string[]; // Array of user UIDs who have read this
  clearedBy?: string[]; // Array of user UIDs who have cleared this
  createdAt: any;
}

export type Category = string;

export const CATEGORIES: string[] = [
  'Vegetables', 'Fruits', 'Dairy', 'Meat', 'Bakery', 'Pantry', 'Spices', 'Lentils',
  'Frozen', 'Cleaning', 'Personal Care', 'Medicine', 'Other'
];

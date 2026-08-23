export type Priority = 'low' | 'medium' | 'high';

export type Category = {
  id: string;
  name: string;
  icon: keyof typeof import('@expo/vector-icons/Ionicons').Ionicons['glyphMap'] | string;
  color: string;
};

export type Reminder = {
  id: string;
  title: string;
  notes?: string;
  // ISO date string
  datetime: string;
  categoryId: string;
  priority: Priority;
  completed: boolean;
  createdAt: string;
  // Optional repeat
  repeat?: 'none' | 'daily' | 'weekly' | 'monthly';
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'personal', name: 'Personal', icon: 'person-outline', color: '#60A5FA' },
  { id: 'work', name: 'Work', icon: 'briefcase-outline', color: '#2563EB' },
  { id: 'health', name: 'Health', icon: 'heart-outline', color: '#38BDF8' },
  { id: 'shopping', name: 'Shopping', icon: 'cart-outline', color: '#0EA5E9' },
  { id: 'study', name: 'Study', icon: 'book-outline', color: '#3B82F6' },
  { id: 'family', name: 'Family', icon: 'people-outline', color: '#0284C7' },
  { id: 'other', name: 'Other', icon: 'ellipsis-horizontal-circle-outline', color: '#64748B' },
];

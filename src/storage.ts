import AsyncStorage from '@react-native-async-storage/async-storage';
import { Reminder, Category, DEFAULT_CATEGORIES } from './types';

const REMINDERS_KEY = '@liquidglass/reminders';
const CATEGORIES_KEY = '@liquidglass/categories';

export async function loadReminders(): Promise<Reminder[]> {
  try {
    const raw = await AsyncStorage.getItem(REMINDERS_KEY);
    if (!raw) return seedReminders();
    const parsed = JSON.parse(raw) as Reminder[];
    return parsed;
  } catch {
    return seedReminders();
  }
}

export async function saveReminders(reminders: Reminder[]): Promise<void> {
  await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
}

export async function loadCategories(): Promise<Category[]> {
  try {
    const raw = await AsyncStorage.getItem(CATEGORIES_KEY);
    if (!raw) return DEFAULT_CATEGORIES;
    return JSON.parse(raw) as Category[];
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export async function saveCategories(categories: Category[]): Promise<void> {
  await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
}

// Seed with a couple of demo reminders so the app feels alive on first run.
function seedReminders(): Reminder[] {
  const now = new Date();
  const in2h = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  const tonight = new Date(now);
  tonight.setHours(20, 0, 0, 0);
  const tomorrow9 = new Date(now);
  tomorrow9.setDate(tomorrow9.getDate() + 1);
  tomorrow9.setHours(9, 0, 0, 0);
  const in3d = new Date(now);
  in3d.setDate(in3d.getDate() + 3);
  in3d.setHours(15, 30, 0, 0);

  const seeds: Reminder[] = [
    {
      id: '1',
      title: 'Morning meditation',
      notes: '15 minutes of mindful breathing to start the day.',
      datetime: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 7, 30).toISOString(),
      categoryId: 'health',
      priority: 'medium',
      completed: false,
      createdAt: now.toISOString(),
      repeat: 'daily',
    },
    {
      id: '2',
      title: 'Team standup meeting',
      notes: 'Share weekly progress and blockers.',
      datetime: in2h.toISOString(),
      categoryId: 'work',
      priority: 'high',
      completed: false,
      createdAt: now.toISOString(),
    },
    {
      id: '3',
      title: 'Pick up groceries',
      notes: 'Milk, eggs, fresh basil, whole grain bread.',
      datetime: tonight.toISOString(),
      categoryId: 'shopping',
      priority: 'low',
      completed: false,
      createdAt: now.toISOString(),
    },
    {
      id: '4',
      title: 'Read 30 pages',
      notes: '"Deep Work" by Cal Newport.',
      datetime: tomorrow9.toISOString(),
      categoryId: 'study',
      priority: 'medium',
      completed: false,
      createdAt: now.toISOString(),
    },
    {
      id: '5',
      title: 'Call mom',
      notes: 'Wish her happy birthday early!',
      datetime: in3d.toISOString(),
      categoryId: 'family',
      priority: 'high',
      completed: false,
      createdAt: now.toISOString(),
    },
  ];
  return seeds;
}

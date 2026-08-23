import { Priority } from './types';

export type RootStackParamList = {
  Home: undefined;
  Add: {
    id?: string;
    title?: string;
    notes?: string;
    datetime?: string;
    categoryId?: string;
    priority?: Priority;
    repeat?: 'none' | 'daily' | 'weekly' | 'monthly';
  };
  Detail: { id: string };
  Stats: undefined;
};

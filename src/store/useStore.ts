import { createContext, useContext } from 'react';
import type { ActivityItem, AppData } from '@/types';

export interface Store extends AppData {
  update: (change: (d: AppData) => Partial<AppData>, note?: string, type?: ActivityItem['type']) => void;
  reset: () => void;
}

export const StoreContext = createContext<Store | null>(null);

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}

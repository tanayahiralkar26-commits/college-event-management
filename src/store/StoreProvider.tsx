import { useEffect, useState, type ReactNode } from 'react';
import { StoreContext } from '@/store/useStore';
import { createSeed } from '@/data/seed';
import type { ActivityItem, AppData } from '@/types';
import { uid } from '@/utils';

const KEY = 'itsa-events-mis-v1';

function load(): AppData {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    const keys = ['events', 'registrations', 'volunteers', 'flashcards', 'announcements', 'activities'];
    if (saved && keys.every((k) => Array.isArray(saved[k]))) return saved;
  } catch {
    // unreadable storage: start from the sample data
  }
  return createSeed();
}

export default function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // storage full or blocked: keep working in memory
    }
  }, [data]);

  /** Applies a change and optionally records it under Recent Activities. */
  const update = (change: (d: AppData) => Partial<AppData>, note?: string, type: ActivityItem['type'] = 'event') =>
    setData((d) => {
      const next = { ...d, ...change(d) };
      if (note) {
        next.activities = [{ id: uid(), type, description: note, createdAt: new Date().toISOString() }, ...next.activities].slice(0, 8);
      }
      return next;
    });

  const reset = () => setData(createSeed());

  return <StoreContext.Provider value={{ ...data, update, reset }}>{children}</StoreContext.Provider>;
}

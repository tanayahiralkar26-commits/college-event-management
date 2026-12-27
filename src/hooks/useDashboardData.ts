import { useStore } from '@/store/useStore';
import { statusOf } from '@/utils';

export const CATEGORY_COLORS: Record<string, string> = {
  Technical: '#06b6d4',
  Cultural: '#f59e0b',
  Sports: '#10b981',
  Other: '#3b82f6',
};

/** The last `past` months up to `future` months ahead, as { key, month } buckets. */
export function monthBuckets(past: number, future = 0) {
  return Array.from({ length: past + future }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - past + 1 + i);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, month: d.toLocaleDateString('en-US', { month: 'short' }) };
  });
}
export const monthKey = (iso: string) => `${new Date(iso).getFullYear()}-${new Date(iso).getMonth()}`;

export function useDashboardData() {
  const { events, registrations, volunteers, activities } = useStore();

  const counts = new Map<string, number>();
  for (const r of registrations) counts.set(r.eventId, (counts.get(r.eventId) ?? 0) + 1);

  const upcoming = events.filter((e) => statusOf(e) === 'Upcoming').sort((a, b) => a.start.localeCompare(b.start));
  const active = new Set(events.filter((e) => statusOf(e) !== 'Completed').map((e) => e.id));

  const monthly = monthBuckets(6).map(({ key, month }) => ({
    month,
    registrations: registrations.filter((r) => monthKey(r.createdAt) === key).length,
  }));
  const categoryDist = Object.keys(CATEGORY_COLORS)
    .map((category) => ({
      category,
      count: events.filter((e) => e.category === category).reduce((s, e) => s + (counts.get(e.id) ?? 0), 0),
    }))
    .filter((c) => c.count > 0);

  return {
    activities: activities.map((a) => ({ ...a, created_at: a.createdAt })),
    upcomingEvents: upcoming.map((e) => ({ ...e, registered: counts.get(e.id) ?? 0 })),
    stats: {
      totalEvents: events.length,
      upcomingEvents: upcoming.length,
      totalRegistrations: registrations.length,
      volunteers: volunteers.filter((v) => active.has(v.eventId)).length,
      heads: events.filter((e) => active.has(e.id)).reduce((s, e) => s + e.heads, 0),
      monthly,
      categoryDist,
    },
  };
}

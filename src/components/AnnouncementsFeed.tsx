import { Megaphone } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { formatDateTime } from '@/utils';
import { PRIORITY_STYLE } from '@/modules/priority';
import { smallButton } from '@/modules/ui';

export default function AnnouncementsFeed({ onViewAll }: { onViewAll: () => void }) {
  const { announcements, events } = useStore();
  const latest = [...announcements].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3);

  return (
    <div className="glass-card rounded-2xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="inline-flex items-center gap-2 font-semibold text-white"><Megaphone className="h-4 w-4 text-cyan-300" /> Announcements</h3>
        <button type="button" className={smallButton} onClick={onViewAll}>View all</button>
      </div>
      {latest.length === 0 && <p className="text-sm text-slate-400">No announcements yet.</p>}
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {latest.map((a) => (
          <li key={a.id} className="rounded-xl border border-slate-700/50 bg-slate-800/40 p-4">
            <span className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${PRIORITY_STYLE[a.priority]}`}>{a.priority}</span>
            <p className="mt-2 text-sm font-medium text-slate-200">{a.title}</p>
            <p className="mt-1 text-xs text-slate-400">{a.message}</p>
            <p className="mt-2 text-[11px] text-slate-500">{events.find((e) => e.id === a.eventId)?.title ?? 'All events'} · {formatDateTime(a.updatedAt)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

import { Activity, CalendarPlus, UserPlus, Eraser } from 'lucide-react';
import type { ActivityItem } from '@/types';

type ActivityRow = ActivityItem & { created_at: string };

const TYPE_STYLE: Record<string, { icon: React.ReactNode; bg: string }> = {
  registration: { icon: <UserPlus className="h-4 w-4" />, bg: 'bg-emerald-500/15 text-emerald-300' },
  event: { icon: <CalendarPlus className="h-4 w-4" />, bg: 'bg-cyan-500/15 text-cyan-300' },
};

function timeAgo(iso: string) {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function RecentActivities({
  activities,
  onClear,
}: {
  activities: ActivityRow[];
  onClear: () => void;
}) {
  return (
    <div className="glass-card flex h-full flex-col rounded-2xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold text-white">Recent Activities</h3>
        <button
          onClick={onClear}
          disabled={activities.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/60 bg-slate-800/60 px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-300"
        >
          <Eraser className="h-3.5 w-3.5" /> Clear
        </button>
      </div>
      {activities.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-8 text-slate-400">
          <Activity className="h-8 w-8" />
          <p className="text-sm">No activity yet</p>
        </div>
      ) : (
        <ol className="relative space-y-1">
          <span className="absolute left-[15px] top-3 bottom-3 w-px bg-slate-700/60" aria-hidden />
          {activities.map((a) => {
            const style = TYPE_STYLE[a.type] ?? TYPE_STYLE.event;
            return (
              <li key={a.id} className="relative flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-slate-800/50">
                <div className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${style.bg}`}>
                  {style.icon}
                </div>
                <div className="min-w-0 pt-0.5">
                  <p className="text-sm leading-snug text-slate-200">{a.description}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{timeAgo(a.created_at)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

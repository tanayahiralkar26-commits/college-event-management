import { MapPin, CalendarDays, Users } from 'lucide-react';
import Tilt3D from '@/components/Tilt3D';
import { CATEGORY_COLORS } from '@/hooks/useDashboardData';
import type { EventItem } from '@/types';

export interface UpcomingEvent extends EventItem {
  registered: number;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function daysUntil(iso: string) {
  const diff = Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
  return diff;
}

const CATEGORY_STYLES: Record<string, string> = {
  Technical: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
  Cultural: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  Sports: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  Other: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
};

export default function UpcomingEvents({
  events,
  onSelect,
}: {
  events: UpcomingEvent[];
  onSelect: (event: UpcomingEvent) => void;
}) {
  if (events.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-6">
        <h3 className="mb-3 font-semibold text-white">Upcoming Events</h3>
        <p className="text-sm text-slate-400">No upcoming events scheduled yet.</p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl p-6">
      <h3 className="mb-5 font-semibold text-white">Upcoming Events</h3>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {events.map((event) => {
          const days = daysUntil(event.start);
          const fillPct = event.capacity > 0 ? Math.min(100, Math.round((event.registered / event.capacity) * 100)) : 0;
          return (
            <Tilt3D key={event.id} intensity={7}>
              <button
                onClick={() => onSelect(event)}
                className="glass-card group relative block h-full w-full cursor-pointer overflow-hidden rounded-xl p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-cyan-500/20"
              >
                <div className="tilt-glare" />
                <div
                  className="absolute left-0 top-0 h-full w-1"
                  style={{ background: CATEGORY_COLORS[event.category] ?? '#94a3b8' }}
                />
                <div className="flex items-start justify-between gap-3 pl-2">
                  <div className="min-w-0">
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        CATEGORY_STYLES[event.category] ?? 'bg-slate-500/15 text-slate-300 border-slate-400/30'
                      }`}
                    >
                      {event.category}
                    </span>
                    <h4 className="mt-1.5 truncate font-semibold text-white">{event.title}</h4>
                  </div>
                  <div className="shrink-0 text-center">
                    <div className="flex h-12 w-12 flex-col items-center justify-center rounded-xl bg-slate-800/80 border border-slate-700/60">
                      <span className="text-sm font-bold leading-none text-white">{formatDate(event.start).split(' ')[1]}</span>
                      <span className="text-[10px] uppercase text-slate-400">{formatDate(event.start).split(' ')[0]}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 pl-2 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {event.venue}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {event.registered}/{event.capacity}
                  </span>
                </div>
                <div className="mt-3 pl-2">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700/60">
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{
                        width: `${fillPct}%`,
                        background: CATEGORY_COLORS[event.category] ?? '#94a3b8',
                      }}
                    />
                  </div>
                </div>
              </button>
            </Tilt3D>
          );
        })}
      </div>
    </div>
  );
}

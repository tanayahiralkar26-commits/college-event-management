import { useEffect, useRef, useState } from 'react';
import { CalendarDays, Clock, Crown, HeartHandshake, MapPin, Users, X } from 'lucide-react';
import { CATEGORY_COLORS } from '@/hooks/useDashboardData';
import type { UpcomingEvent } from '@/components/UpcomingEvents';
import { useStore } from '@/store/useStore';
import { formatDateTime, registrationBlock } from '@/utils';
import { primaryButton, smallButton } from '@/modules/ui';

const CATEGORY_BADGES: Record<string, string> = {
  Technical: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
  Cultural: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  Sports: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  Other: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
};

function daysUntil(iso: string) {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
}

export default function EventModal({
  event,
  onClose,
  onOpen,
}: {
  event: UpcomingEvent | null;
  onClose: () => void;
  onOpen: (module: 'Registrations' | 'Flashcards', eventId: string) => void;
}) {
  const { volunteers } = useStore();
  // Keeps the effect below from restarting whenever the parent re-renders.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const [barWidth, setBarWidth] = useState(0);

  useEffect(() => {
    if (!event) return;
    document.body.style.overflow = 'hidden';
    setBarWidth(0);
    const t = setTimeout(() => {
      setBarWidth(event.capacity > 0 ? Math.min(100, Math.round((event.registered / event.capacity) * 100)) : 0);
    }, 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
    };
  }, [event?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!event) return null;

  const days = daysUntil(event.start);
  const block = registrationBlock(event, event.registered);
  const fillPct = event.capacity > 0 ? Math.min(100, Math.round((event.registered / event.capacity) * 100)) : 0;
  const color = CATEGORY_COLORS[event.category] ?? '#94a3b8';

  return (
    <div
      className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card glass-card relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6 sm:p-8">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-slate-700/60 bg-slate-800/70 text-slate-400 transition-colors hover:text-white"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <span
          className={`inline-block rounded-full border px-3 py-1 text-xs font-medium ${
            CATEGORY_BADGES[event.category] ?? 'bg-slate-500/15 text-slate-300 border-slate-400/30'
          }`}
        >
          {event.category}
        </span>
        <h3 className="mt-3 pr-10 text-2xl font-bold leading-snug text-white">{event.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">{event.description}</p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <InfoRow icon={<MapPin className="h-4 w-4" />} label="Venue" value={event.venue} />
          <InfoRow
            icon={<CalendarDays className="h-4 w-4" />}
            label="Date"
            value={new Date(event.start).toLocaleDateString('en-IN', { weekday: 'short', month: 'long', day: 'numeric' })}
          />
          <InfoRow
            icon={<Clock className="h-4 w-4" />}
            label="Time"
            value={new Date(event.start).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
          />
          <InfoRow
            icon={<Users className="h-4 w-4" />}
            label="Registrations"
            value={`${event.registered} of ${event.capacity} seats`}
          />
          <InfoRow icon={<HeartHandshake className="h-4 w-4" />} label="Volunteers" value={String(volunteers.filter((v) => v.eventId === event.id).length)} />
          <InfoRow icon={<Crown className="h-4 w-4" />} label="Club Heads" value={String(event.heads)} />
        </div>

        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-slate-400">Seats filled</span>
            <span className="font-semibold text-white">{fillPct}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-700/60">
            <div
              className="h-full rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${barWidth}%`, background: `linear-gradient(90deg, ${color}, #10b981)` }}
            />
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {days === 0 ? 'Happening today' : days === 1 ? 'Happening tomorrow' : `${days} days to go`}
            {' · '}Register by {formatDateTime(event.deadline)}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" disabled={!!block} className={`${primaryButton} flex-1`} onClick={() => onOpen('Registrations', event.id)}>
            {block || 'Register now'}
          </button>
          <button type="button" className={smallButton} onClick={() => onOpen('Flashcards', event.id)}>View flashcards</button>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-700/50 bg-slate-800/40 px-3.5 py-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-700/50 text-cyan-300">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-slate-500">{label}</p>
        <p className="truncate text-sm font-medium text-slate-200">{value}</p>
      </div>
    </div>
  );
}

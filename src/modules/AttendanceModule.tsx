import { useState } from 'react';
import { useStore } from '@/store/useStore';
import type { Registration } from '@/types';
import { percent, statusOf } from '@/utils';
import { Empty, EventSelect, inputClass, rowClass, smallButton } from '@/modules/ui';

export default function AttendanceModule() {
  const { events, registrations, update } = useStore();
  const [eventId, setEventId] = useState(events.find((e) => statusOf(e) !== 'Upcoming')?.id ?? events[0]?.id ?? '');
  const [search, setSearch] = useState('');

  const all = registrations.filter((r) => r.eventId === eventId);
  const present = all.filter((r) => r.attendance === 'present').length;
  const absent = all.filter((r) => r.attendance === 'absent').length;
  const list = all.filter((r) => `${r.name} ${r.prn}`.toLowerCase().includes(search.trim().toLowerCase()));
  const event = events.find((e) => e.id === eventId);

  const mark = (ids: string[], attendance: Registration['attendance']) =>
    update((d) => ({ registrations: d.registrations.map((r) => (ids.includes(r.id) ? { ...r, attendance } : r)) }));

  return (
    <div className="space-y-4">
      <EventSelect events={events} value={eventId} onChange={setEventId} />
      {event && statusOf(event) === 'Upcoming' && <p className="text-xs text-amber-300">This event has not started yet.</p>}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[['Present', present], ['Absent', absent], ['Not marked', all.length - present - absent], ['Attendance', `${percent(present, all.length)}%`]].map(([label, value]) => (
          <div key={label} className={rowClass}>
            <p className="text-lg font-bold text-white">{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </div>
      <input aria-label="Search students" className={inputClass} placeholder="Search name or PRN" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="flex gap-2">
        <button type="button" className={smallButton} disabled={!list.length} onClick={() => mark(list.map((r) => r.id), 'present')}>Mark shown as present</button>
        <button type="button" className={smallButton} disabled={!list.length} onClick={() => mark(list.map((r) => r.id), null)}>Clear shown</button>
      </div>
      {list.length === 0 && <Empty text="No registered students found." />}
      <ul className="space-y-2">
        {list.map((r) => (
          <li key={r.id} className={`${rowClass} flex flex-wrap items-center gap-2`}>
            <div className="min-w-0 flex-1 basis-40">
              <p className="truncate text-sm font-medium text-slate-200">{r.name}</p>
              <p className="truncate text-xs text-slate-500">{r.prn} · {r.department}</p>
            </div>
            <div className="flex gap-2">
            {(['present', 'absent'] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={r.attendance === value}
                onClick={() => mark([r.id], value)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  r.attendance !== value
                    ? 'border-slate-700/60 bg-slate-800/60 text-slate-400 hover:text-white'
                    : value === 'present'
                      ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-300'
                      : 'border-rose-400/40 bg-rose-500/20 text-rose-300'
                }`}
              >
                {value}
              </button>
            ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

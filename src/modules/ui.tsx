import type { ReactNode } from 'react';
import type { EventItem } from '@/types';
import { formatDate } from '@/utils';

export const inputClass =
  'w-full rounded-xl border border-slate-700/60 bg-slate-900/60 px-3.5 py-2.5 text-sm text-slate-200 placeholder:text-slate-500 [color-scheme:dark] focus:border-cyan-400/50 focus:outline-none';
export const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50';
export const smallButton =
  'inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700/60 bg-slate-800/60 px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-40';
export const rowClass = 'rounded-xl border border-slate-700/50 bg-slate-800/40 px-3.5 py-3';

export function Field({ label, error, wide, children }: { label: string; error?: string; wide?: boolean; children: ReactNode }) {
  return (
    <label className={`block ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="mb-1 block text-[11px] uppercase tracking-wide text-slate-500">{label}</span>
      {children}
      {error && <span role="alert" className="mt-1 block text-xs text-rose-300">{error}</span>}
    </label>
  );
}

export function Options({ values }: { values: readonly string[] }) {
  return <>{values.map((v) => <option key={v}>{v}</option>)}</>;
}

export function EventSelect({ events, value, onChange, allLabel }: {
  events: EventItem[];
  value: string;
  onChange: (id: string) => void;
  allLabel?: string;
}) {
  return (
    <select aria-label="Select event" className={inputClass} value={value} onChange={(e) => onChange(e.target.value)}>
      {allLabel !== undefined && <option value="">{allLabel}</option>}
      {events.map((e) => <option key={e.id} value={e.id}>{e.title} ({formatDate(e.start)})</option>)}
    </select>
  );
}

export function FormActions({ label, onCancel }: { label: string; onCancel: () => void }) {
  return (
    <div className="flex gap-3 sm:col-span-2">
      <button type="submit" className={`${primaryButton} flex-1`}>{label}</button>
      <button type="button" className={smallButton} onClick={onCancel}>Cancel</button>
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return <p className="rounded-xl border border-dashed border-slate-700/60 p-6 text-center text-sm text-slate-500">{text}</p>;
}

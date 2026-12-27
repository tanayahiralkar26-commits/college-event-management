import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { CATEGORIES, type EventItem } from '@/types';
import { formatDateTime, statusOf, uid } from '@/utils';
import { Empty, Field, FormActions, Options, inputClass, primaryButton, rowClass, smallButton } from '@/modules/ui';

const EMPTY = { title: '', description: '', category: 'Technical', venue: '', start: '', end: '', deadline: '', capacity: '100', heads: '2' };

const STATUS_STYLE = {
  Upcoming: 'bg-cyan-500/15 text-cyan-300',
  Ongoing: 'bg-emerald-500/15 text-emerald-300',
  Completed: 'bg-slate-500/15 text-slate-300',
};

export default function EventsModule() {
  const { events, registrations, volunteers, update } = useStore();
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [viewing, setViewing] = useState('');

  const count = (id: string) => registrations.filter((r) => r.eventId === id).length;
  const bind = (key: keyof typeof EMPTY) => ({
    className: inputClass,
    value: form[key],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  const open = (event?: EventItem) => {
    setErrors({});
    setEditing(event?.id ?? 'new');
    setForm(event ? { ...event, capacity: String(event.capacity), heads: String(event.heads) } : EMPTY);
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    const found: Record<string, string> = {};
    const capacity = Number(form.capacity);
    const heads = Number(form.heads);
    if (!form.title.trim()) found.title = 'Event name is required';
    if (!form.description.trim()) found.description = 'Description is required';
    if (!form.venue.trim()) found.venue = 'Venue is required';
    if (!form.start) found.start = 'Pick the start date and time';
    if (!form.end) found.end = 'Pick the end date and time';
    else if (form.end <= form.start) found.end = 'End must be after the start';
    if (!form.deadline) found.deadline = 'Pick a registration deadline';
    else if (form.deadline > form.start) found.deadline = 'Deadline must be before the event starts';
    if (!Number.isInteger(capacity) || capacity < 1) found.capacity = 'Enter a whole number, 1 or more';
    else if (editing !== 'new' && capacity < count(editing!)) found.capacity = `${count(editing!)} students are already registered`;
    if (!Number.isInteger(heads) || heads < 0) found.heads = 'Enter a whole number, 0 or more';
    setErrors(found);
    if (Object.keys(found).length) return;

    const isNew = editing === 'new';
    const event: EventItem = {
      ...form,
      id: isNew ? uid() : editing!,
      title: form.title.trim(),
      description: form.description.trim(),
      venue: form.venue.trim(),
      capacity,
      heads,
    };
    update(
      (d) => ({ events: isNew ? [...d.events, event] : d.events.map((x) => (x.id === event.id ? event : x)) }),
      `${event.title} ${isNew ? 'published' : 'updated'}`,
    );
    setEditing(null);
  };

  const remove = (event: EventItem) => {
    if (!window.confirm(`Delete "${event.title}" with its registrations, volunteers, flashcards and announcements?`)) return;
    const keep = <T extends { eventId: string }>(list: T[]) => list.filter((x) => x.eventId !== event.id);
    update(
      (d) => ({
        events: d.events.filter((x) => x.id !== event.id),
        registrations: keep(d.registrations),
        volunteers: keep(d.volunteers),
        flashcards: keep(d.flashcards),
        announcements: keep(d.announcements),
      }),
      `${event.title} deleted`,
    );
  };

  if (editing) {
    return (
      <form noValidate onSubmit={save} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field wide label="Event name" error={errors.title}><input {...bind('title')} /></Field>
        <Field wide label="Description" error={errors.description}><textarea rows={3} {...bind('description')} /></Field>
        <Field label="Category"><select {...bind('category')}><Options values={CATEGORIES} /></select></Field>
        <Field label="Venue" error={errors.venue}><input {...bind('venue')} /></Field>
        <Field label="Starts (date and time)" error={errors.start}><input type="datetime-local" {...bind('start')} /></Field>
        <Field label="Ends (date and time)" error={errors.end}><input type="datetime-local" {...bind('end')} /></Field>
        <Field wide label="Registration deadline" error={errors.deadline}><input type="datetime-local" {...bind('deadline')} /></Field>
        <Field label="Capacity" error={errors.capacity}><input type="number" min={1} {...bind('capacity')} /></Field>
        <Field label="Club heads" error={errors.heads}><input type="number" min={0} {...bind('heads')} /></Field>
        <FormActions label="Save event" onCancel={() => setEditing(null)} />
      </form>
    );
  }

  const list = events
    .filter((e) => `${e.title} ${e.venue}`.toLowerCase().includes(search.trim().toLowerCase()))
    .filter((e) => (!category || e.category === category) && (!status || statusOf(e) === status))
    .sort((a, b) => b.start.localeCompare(a.start));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input aria-label="Search events" className={inputClass} placeholder="Search name or venue" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Filter by category" className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option><Options values={CATEGORIES} />
        </select>
        <select aria-label="Filter by status" className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option><Options values={Object.keys(STATUS_STYLE)} />
        </select>
      </div>
      <button type="button" className={`${primaryButton} w-full`} onClick={() => open()}><Plus className="h-4 w-4" /> Create event</button>
      {list.length === 0 && <Empty text="No events match your search." />}
      <ul className="space-y-2">
        {list.map((event) => (
          <li key={event.id} className={rowClass}>
            <div className="flex flex-wrap items-center gap-2">
              <div className="min-w-0 flex-1 basis-48">
                <p className="text-sm font-medium text-slate-200">{event.title}</p>
                <p className="text-xs text-slate-500">{event.category} · {formatDateTime(event.start)} · {event.venue}</p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${STATUS_STYLE[statusOf(event)]}`}>{statusOf(event)}</span>
              <button type="button" className={smallButton} onClick={() => setViewing(viewing === event.id ? '' : event.id)}>{viewing === event.id ? 'Hide' : 'View'}</button>
              <button type="button" className={smallButton} onClick={() => open(event)} aria-label={`Edit ${event.title}`}><Pencil className="h-3.5 w-3.5" /></button>
              <button type="button" className={smallButton} onClick={() => remove(event)} aria-label={`Delete ${event.title}`}><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
            {viewing === event.id && (
              <div className="mt-3 space-y-1 border-t border-slate-700/50 pt-3 text-xs text-slate-400">
                <p className="text-sm text-slate-300">{event.description}</p>
                <p>Ends: {formatDateTime(event.end)}</p>
                <p>Registration deadline: {formatDateTime(event.deadline)}</p>
                <p>{count(event.id)} of {event.capacity} seats filled · {volunteers.filter((v) => v.eventId === event.id).length} volunteers · {event.heads} club heads</p>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

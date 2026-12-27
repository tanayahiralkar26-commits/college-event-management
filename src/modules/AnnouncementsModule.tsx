import { useState, type FormEvent } from 'react';
import { Megaphone, Pencil, Trash2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { PRIORITIES, type Announcement } from '@/types';
import { formatDateTime, uid } from '@/utils';
import { PRIORITY_STYLE } from '@/modules/priority';
import { Empty, EventSelect, Field, FormActions, Options, inputClass, primaryButton, rowClass, smallButton } from '@/modules/ui';

export default function AnnouncementsModule() {
  const { events, announcements, update } = useStore();
  const [filter, setFilter] = useState('');
  const [priority, setPriority] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ eventId: '', title: '', message: '', priority: 'Normal' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const eventName = (id: string) => events.find((e) => e.id === id)?.title ?? 'All events';
  const list = announcements
    .filter((a) => (!filter || a.eventId === filter) && (!priority || a.priority === priority))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const bind = (key: keyof typeof form) => ({
    className: inputClass,
    value: form[key],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  const open = (a?: Announcement) => {
    setErrors({});
    setEditing(a?.id ?? 'new');
    setForm(a ? { eventId: a.eventId, title: a.title, message: a.message, priority: a.priority } : { eventId: filter, title: '', message: '', priority: 'Normal' });
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    const title = form.title.trim();
    const message = form.message.trim();
    const found: Record<string, string> = {};
    if (!title) found.title = 'Title is required';
    if (!message) found.message = 'Message is required';
    setErrors(found);
    if (Object.keys(found).length) return;

    const now = new Date().toISOString();
    const values = { ...form, title, message, updatedAt: now };
    update(
      (d) => ({
        announcements:
          editing === 'new'
            ? [{ ...values, id: uid(), createdAt: now }, ...d.announcements]
            : d.announcements.map((a) => (a.id === editing ? { ...a, ...values } : a)),
      }),
      `Announcement ${editing === 'new' ? 'posted' : 'updated'}: ${title}`,
    );
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      {editing ? (
        <form noValidate onSubmit={save} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Event"><EventSelect events={events} value={form.eventId} onChange={(eventId) => setForm((f) => ({ ...f, eventId }))} allLabel="All events" /></Field>
          <Field label="Priority"><select {...bind('priority')}><Options values={PRIORITIES} /></select></Field>
          <Field wide label="Title" error={errors.title}><input {...bind('title')} /></Field>
          <Field wide label="Message" error={errors.message}><textarea rows={3} {...bind('message')} /></Field>
          <FormActions label={editing === 'new' ? 'Post announcement' : 'Save changes'} onCancel={() => setEditing(null)} />
        </form>
      ) : (
        <button type="button" className={`${primaryButton} w-full`} onClick={() => open()}><Megaphone className="h-4 w-4" /> New announcement</button>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <EventSelect events={events} value={filter} onChange={setFilter} allLabel="Every announcement" />
        <select aria-label="Filter by priority" className={inputClass} value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All priorities</option><Options values={PRIORITIES} />
        </select>
      </div>
      {list.length === 0 && <Empty text="No announcements found." />}
      <ul className="space-y-2">
        {list.map((a) => (
          <li key={a.id} className={rowClass}>
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <span className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${PRIORITY_STYLE[a.priority]}`}>{a.priority}</span>
                <p className="mt-1 text-sm font-medium text-slate-200">{a.title}</p>
                <p className="text-sm text-slate-400">{a.message}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {eventName(a.eventId)} · Posted {formatDateTime(a.createdAt)}{a.updatedAt !== a.createdAt && ` · Updated ${formatDateTime(a.updatedAt)}`}
                </p>
              </div>
              <button type="button" className={smallButton} onClick={() => open(a)} aria-label={`Edit ${a.title}`}><Pencil className="h-3.5 w-3.5" /></button>
              <button
                type="button"
                className={smallButton}
                aria-label={`Delete ${a.title}`}
                onClick={() => {
                  if (window.confirm(`Delete "${a.title}"?`)) update((d) => ({ announcements: d.announcements.filter((x) => x.id !== a.id) }));
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

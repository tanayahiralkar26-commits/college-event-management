import { useState, type FormEvent } from 'react';
import { Pencil, Trash2, UserPlus } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { RESPONSIBILITIES, type Volunteer } from '@/types';
import { isEmail, uid } from '@/utils';
import { Empty, EventSelect, Field, FormActions, Options, inputClass, primaryButton, rowClass, smallButton } from '@/modules/ui';

export default function VolunteersModule() {
  const { events, volunteers, update } = useStore();
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', eventId: '', responsibility: 'Coordination' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const title = (id: string) => events.find((e) => e.id === id)?.title ?? '';
  const list = volunteers.filter((v) => !filter || v.eventId === filter);
  const bind = (key: keyof typeof form) => ({
    className: inputClass,
    value: form[key],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  const open = (v?: Volunteer) => {
    setErrors({});
    setEditing(v?.id ?? 'new');
    setForm(v ? { ...v } : { name: '', email: '', eventId: filter || events[0]?.id || '', responsibility: 'Coordination' });
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const found: Record<string, string> = {};
    if (name.length < 2) found.name = 'Enter the volunteer’s name';
    if (!isEmail(email)) found.email = 'Enter a valid email address';
    else if (volunteers.some((v) => v.id !== editing && v.eventId === form.eventId && v.email === email)) found.email = 'Already assigned to this event';
    if (!form.eventId) found.eventId = 'Create an event first';
    setErrors(found);
    if (Object.keys(found).length) return;

    const volunteer = { id: editing === 'new' ? uid() : editing!, name, email, eventId: form.eventId, responsibility: form.responsibility };
    update(
      (d) => ({ volunteers: editing === 'new' ? [volunteer, ...d.volunteers] : d.volunteers.map((v) => (v.id === editing ? volunteer : v)) }),
      `${name} assigned to ${volunteer.responsibility} for ${title(volunteer.eventId)}`,
    );
    setEditing(null);
  };

  const remove = (v: Volunteer) => {
    if (!window.confirm(`Remove ${v.name} from ${title(v.eventId)}?`)) return;
    update((d) => ({ volunteers: d.volunteers.filter((x) => x.id !== v.id) }), `${v.name} removed from ${title(v.eventId)}`);
  };

  return (
    <div className="space-y-4">
      {editing ? (
        <form noValidate onSubmit={save} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Name" error={errors.name}><input {...bind('name')} /></Field>
          <Field label="Email" error={errors.email}><input type="email" {...bind('email')} /></Field>
          <Field label="Assigned event" error={errors.eventId}>
            <EventSelect events={events} value={form.eventId} onChange={(eventId) => setForm((f) => ({ ...f, eventId }))} />
          </Field>
          <Field label="Responsibility"><select {...bind('responsibility')}><Options values={RESPONSIBILITIES} /></select></Field>
          <FormActions label={editing === 'new' ? 'Add volunteer' : 'Save changes'} onCancel={() => setEditing(null)} />
        </form>
      ) : (
        <button type="button" disabled={!events.length} className={`${primaryButton} w-full`} onClick={() => open()}><UserPlus className="h-4 w-4" /> Add volunteer</button>
      )}

      <EventSelect events={events} value={filter} onChange={setFilter} allLabel="All events" />
      <div className="flex flex-wrap gap-2">
        {RESPONSIBILITIES.map((r) => (
          <span key={r} className="rounded-full border border-slate-700/60 bg-slate-800/50 px-3 py-1 text-xs text-slate-300">
            {r}: {list.filter((v) => v.responsibility === r).length}
          </span>
        ))}
      </div>
      <p className="text-xs text-slate-400">{list.length} assignments</p>
      {list.length === 0 && <Empty text="No volunteers assigned yet." />}
      <ul className="space-y-2">
        {list.map((v) => (
          <li key={v.id} className={`${rowClass} flex items-center gap-2`}>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-200">{v.name}</p>
              <p className="truncate text-xs text-slate-500">{v.responsibility} · {title(v.eventId)} · {v.email}</p>
            </div>
            <button type="button" className={smallButton} onClick={() => open(v)} aria-label={`Edit ${v.name}`}><Pencil className="h-3.5 w-3.5" /></button>
            <button type="button" className={smallButton} onClick={() => remove(v)} aria-label={`Remove ${v.name}`}><Trash2 className="h-3.5 w-3.5" /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}

import { useState, type FormEvent } from 'react';
import { Pencil, Trash2, UserPlus } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { DEPARTMENTS, YEARS, type Registration } from '@/types';
import { isEmail, registrationBlock, uid } from '@/utils';
import { Empty, EventSelect, Field, FormActions, Options, inputClass, primaryButton, rowClass, smallButton } from '@/modules/ui';

const EMPTY = { name: '', prn: '', email: '', department: 'IT', year: 'Second Year' , volunteer: ''};

export default function RegistrationsModule({ initialEventId }: { initialEventId: string }) {
  const { events, registrations, volunteers, update } = useStore();
  const [eventId, setEventId] = useState(
    initialEventId || events.find((e) => !registrationBlock(e, 0))?.id || events[0]?.id || '',
  );
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<string | null>(initialEventId ? 'new' : null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [message, setMessage] = useState('');

  const event = events.find((e) => e.id === eventId);
  if (!event) return <Empty text="Create an event first." />;

  const all = registrations.filter((r) => r.eventId === eventId);
  const block = registrationBlock(event, all.length);
  const list = all
    .filter((r) => `${r.name} ${r.prn} ${r.email}`.toLowerCase().includes(search.trim().toLowerCase()))
    .filter((r) => (!department || r.department === department) && (!year || r.year === year));

  const bind = (key: keyof typeof EMPTY) => ({
    className: inputClass,
    value: form[key],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  const open = (r?: Registration) => {
    setErrors({});
    setMessage('');
    setEditing(r?.id ?? 'new');
    setForm(r ? { name: r.name, prn: r.prn, email: r.email, department: r.department, year: r.year, volunteer: r.volunteer ?? '' } : EMPTY);
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    const prn = form.prn.trim().toUpperCase();
    const email = form.email.trim().toLowerCase();
    const others = all.filter((r) => r.id !== editing);
    const found: Record<string, string> = {};
    if (!/^[\p{L}][\p{L}\p{M} .'-]{1,}$/u.test(name)) found.name = 'Enter the full name (letters only)';
    if (!/^[A-Z0-9]{6,15}$/.test(prn)) found.prn = 'PRN must be 6 to 15 letters or digits';
    else if (others.some((r) => r.prn === prn)) found.prn = 'This PRN is already registered for this event';
    if (!isEmail(email)) found.email = 'Enter a valid email address';
    else if (others.some((r) => r.email === email)) found.email = 'This email is already registered for this event';
    setErrors(found);
    if (Object.keys(found).length) return;

    const values = { ...form, name, prn, email };
    if (editing === 'new') {
      if (block) return;
      const added: Registration = { ...values, id: uid(), eventId, attendance: null, createdAt: new Date().toISOString() };
      update((d) => ({ registrations: [added, ...d.registrations] }), `${name} registered for ${event.title}`, 'registration');
    } else {
      update((d) => ({ registrations: d.registrations.map((r) => (r.id === editing ? { ...r, ...values } : r)) }));
    }
    setMessage(`${name} saved.`);
    setEditing(null);
  };

  const remove = (r: Registration) => {
    if (!window.confirm(`Delete ${r.name}'s registration?`)) return;
    update((d) => ({ registrations: d.registrations.filter((x) => x.id !== r.id) }), `${r.name} removed from ${event.title}`, 'registration');
    setMessage('');
  };

  return (
    <div className="space-y-4">
      <EventSelect events={events} value={eventId} onChange={(id) => { setEventId(id); setEditing(null); setMessage(''); }} />
      <p className="text-xs text-slate-400">{all.length} of {event.capacity} seats filled{block && <span className="text-amber-300"> · {block}</span>}</p>

      {editing ? (
        editing === 'new' && block ? (
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-amber-300">{block}. New registrations are closed.</p>
            <button type="button" className={smallButton} onClick={() => setEditing(null)}>Back</button>
          </div>
        ) : (
          <form noValidate onSubmit={save} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Student name" error={errors.name}><input {...bind('name')} /></Field>
            <Field label="PRN" error={errors.prn}><input {...bind('prn')} /></Field>
            <Field wide label="Email" error={errors.email}><input type="email" {...bind('email')} /></Field>
            <Field label="Department"><select {...bind('department')}><Options values={DEPARTMENTS} /></select></Field>
            <Field label="Academic year"><select {...bind('year')}><Options values={YEARS} /></select></Field>
            <Field wide label="Volunteer name">
  <select {...bind('volunteer')}>
    <option value="">Not assigned</option>
    <Options values={volunteers.filter((v) => v.eventId === eventId).map((v) => v.name)} />
  </select>
</Field>
            <FormActions label={editing === 'new' ? 'Register student' : 'Save changes'} onCancel={() => setEditing(null)} />
          </form>
        )
      ) : (
        <button type="button" disabled={!!block} className={`${primaryButton} w-full`} onClick={() => open()}><UserPlus className="h-4 w-4" /> New registration</button>
      )}
      {message && <p role="status" className="text-xs text-emerald-300">{message}</p>}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input aria-label="Search students" className={inputClass} placeholder="Search name, PRN or email" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Filter by department" className={inputClass} value={department} onChange={(e) => setDepartment(e.target.value)}>
          <option value="">All departments</option><Options values={DEPARTMENTS} />
        </select>
        <select aria-label="Filter by year" className={inputClass} value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">All years</option><Options values={YEARS} />
        </select>
      </div>
      {list.length === 0 && <Empty text="No students found." />}
      <ul className="space-y-2">
        {list.map((r) => (
          <li key={r.id} className={`${rowClass} flex items-center gap-2`}>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-200">{r.name}</p>
              <p className="truncate text-xs text-slate-500">{r.prn} · {r.department} · {r.year} {r.volunteer && ` · Volunteer: ${r.volunteer}`}· {r.email}</p>
            </div>
            <button type="button" className={smallButton} onClick={() => open(r)} aria-label={`Edit ${r.name}`}><Pencil className="h-3.5 w-3.5" /></button>
            <button type="button" className={smallButton} onClick={() => remove(r)} aria-label={`Delete ${r.name}`}><Trash2 className="h-3.5 w-3.5" /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}

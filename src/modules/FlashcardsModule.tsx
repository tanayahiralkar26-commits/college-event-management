import { useState, type FormEvent } from 'react';
import { Check, ChevronLeft, ChevronRight, Pencil, Plus, RotateCw, Trash2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { CARD_TOPICS } from '@/types';
import { percent, uid } from '@/utils';
import { Empty, EventSelect, Field, FormActions, Options, inputClass, smallButton } from '@/modules/ui';

export default function FlashcardsModule({ initialEventId }: { initialEventId: string }) {
  const { events, flashcards, update } = useStore();
  const [eventId, setEventId] = useState(initialEventId || events[0]?.id || '');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ topic: 'Details', question: '', answer: '' });
  const [error, setError] = useState('');

  const cards = flashcards.filter((c) => c.eventId === eventId);
  const position = Math.min(index, Math.max(0, cards.length - 1));
  const card = cards[position];
  const done = cards.filter((c) => c.understood).length;

  const go = (step: number) => {
    setIndex((position + step + cards.length) % cards.length);
    setFlipped(false);
  };
  const bind = (key: keyof typeof form) => ({
    className: inputClass,
    value: form[key],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  const save = (e: FormEvent) => {
    e.preventDefault();
    const question = form.question.trim();
    const answer = form.answer.trim();
    if (!question || !answer) return setError('Both a question and an answer are required.');
    if (editing === 'new') {
      update((d) => ({ flashcards: [...d.flashcards, { id: uid(), eventId, topic: form.topic, question, answer, understood: false }] }));
      setIndex(cards.length);
    } else {
      update((d) => ({ flashcards: d.flashcards.map((c) => (c.id === editing ? { ...c, topic: form.topic, question, answer } : c)) }));
    }
    setFlipped(false);
    setEditing(null);
  };

  const open = (isNew: boolean) => {
    setError('');
    setEditing(isNew ? 'new' : card.id);
    setForm(isNew ? { topic: 'Details', question: '', answer: '' } : { topic: card.topic, question: card.question, answer: card.answer });
  };

  if (!events.length) return <Empty text="Create an event first." />;

  return (
    <div className="space-y-4">
      <EventSelect events={events} value={eventId} onChange={(id) => { setEventId(id); setIndex(0); setFlipped(false); setEditing(null); }} />
      <div>
        <div className="mb-1 flex justify-between text-xs text-slate-400">
          <span>{done} understood · {cards.length - done} pending</span>
          <span>{percent(done, cards.length)}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-700/60">
          <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all duration-500" style={{ width: `${percent(done, cards.length)}%` }} />
        </div>
      </div>

      {editing ? (
        <form noValidate onSubmit={save} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field wide label="Topic"><select {...bind('topic')}><Options values={CARD_TOPICS} /></select></Field>
          <Field wide label="Front (question)"><input {...bind('question')} /></Field>
          <Field wide label="Back (answer)" error={error}><textarea rows={3} {...bind('answer')} /></Field>
          <FormActions label="Save card" onCancel={() => setEditing(null)} />
        </form>
      ) : card ? (
        <>
          <button type="button" className="flashcard block h-60 w-full" onClick={() => setFlipped(!flipped)} aria-label={flipped ? 'Show question' : 'Show answer'}>
            <span key={card.id} className={`flashcard-inner ${flipped ? 'is-flipped' : ''}`}>
              <span className="flashcard-face" aria-hidden={flipped}>
                <span className="text-xs font-semibold uppercase tracking-[.18em] text-cyan-300">{card.topic}</span>
                <span className="text-lg font-bold text-white">{card.question}</span>
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500"><RotateCw className="h-3.5 w-3.5" /> Tap to flip</span>
              </span>
              <span className="flashcard-face flashcard-back" aria-hidden={!flipped}>
                <span className="text-xs font-semibold uppercase tracking-[.18em] text-emerald-300">Answer</span>
                <span className="text-sm leading-6 text-slate-200">{card.answer}</span>
              </span>
            </span>
          </button>
          <div className="flex items-center justify-between">
            <button type="button" className={smallButton} onClick={() => go(-1)}><ChevronLeft className="h-4 w-4" /> Previous</button>
            <span className="text-xs text-slate-400">{position + 1} / {cards.length}</span>
            <button type="button" className={smallButton} onClick={() => go(1)}>Next <ChevronRight className="h-4 w-4" /></button>
          </div>
        </>
      ) : (
        <Empty text="No cards for this event yet." />
      )}

      {!editing && (
        <div className="flex flex-wrap justify-center gap-2">
          {card && (
            <>
              <button
                type="button"
                aria-pressed={card.understood}
                className={`${smallButton} ${card.understood ? '!border-emerald-400/40 !text-emerald-300' : ''}`}
                onClick={() => update((d) => ({ flashcards: d.flashcards.map((c) => (c.id === card.id ? { ...c, understood: !c.understood } : c)) }))}
              >
                <Check className="h-3.5 w-3.5" /> {card.understood ? 'Understood' : 'Mark understood'}
              </button>
              <button type="button" className={smallButton} onClick={() => open(false)}><Pencil className="h-3.5 w-3.5" /> Edit</button>
              <button
                type="button"
                className={smallButton}
                onClick={() => {
                  if (!window.confirm('Delete this card?')) return;
                  update((d) => ({ flashcards: d.flashcards.filter((c) => c.id !== card.id) }));
                  setFlipped(false);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </>
          )}
          <button type="button" className={smallButton} onClick={() => open(true)}><Plus className="h-3.5 w-3.5" /> Add card</button>
        </div>
      )}
    </div>
  );
}

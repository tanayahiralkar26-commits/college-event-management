import { useEffect, type CSSProperties } from 'react';
import {
  ArrowUpRight, CalendarDays, BarChart3,
  ClipboardCheck, HeartHandshake, Layers, Megaphone, Sparkles, Users, X,
} from 'lucide-react';
import Tilt3D from '@/components/Tilt3D';
import Reveal from '@/components/Reveal';
import EventsModule from '@/modules/EventsModule';
import FlashcardsModule from '@/modules/FlashcardsModule';
import RegistrationsModule from '@/modules/RegistrationsModule';
import VolunteersModule from '@/modules/VolunteersModule';
import AttendanceModule from '@/modules/AttendanceModule';
import AnnouncementsModule from '@/modules/AnnouncementsModule';
import ReportsModule from '@/modules/ReportsModule';

export type ModuleName = 'Events' | 'Flashcards' | 'Registrations' | 'Volunteers' | 'Attendance' | 'Announcements' | 'Reports';
export type Workspace = { module: ModuleName; eventId: string } | null;

type Module = {
  title: ModuleName;
  subtitle: string;
  description: string;
  icon: typeof CalendarDays;
  accent: string;
  glow: string;
  metric: string;
  metricLabel: string;
};

const modules: Module[] = [
  {
    title: 'Events', subtitle: 'Create the moment',
    description: 'Create and publish campus events, manage event details, and keep track of what is coming next.',
    icon: CalendarDays, accent: '#22d3ee', glow: 'rgba(34,211,238,.2)',
    metric: 'Live workspace', metricLabel: 'Event planning',
  },
  {
    title: 'Registrations', subtitle: 'Every attendee, in sync',
    description: 'Explore student registrations, review attendee details, and manage participation event by event.',
    icon: Users, accent: '#818cf8', glow: 'rgba(129,140,248,.2)',
    metric: 'Connected', metricLabel: 'Student entries',
  },
  {
    title: 'Volunteers', subtitle: 'Power behind the event',
    description: 'Organise volunteers, assign responsibilities, and keep every event team coordinated.',
    icon: HeartHandshake, accent: '#34d399', glow: 'rgba(52,211,153,.2)',
    metric: 'Team hub', metricLabel: 'People & roles',
  },
  {
    title: 'Attendance', subtitle: 'Know who showed up',
    description: 'Track event attendance and get a clear view of student participation after each event.',
    icon: ClipboardCheck, accent: '#fbbf24', glow: 'rgba(251,191,36,.18)',
    metric: 'Trackable', metricLabel: 'Event presence',
  },
  {
    title: 'Flashcards', subtitle: 'Learn before you go',
    description: 'Flip through event details, rules, schedules and FAQs, and track what you have understood.',
    icon: Layers, accent: '#fb7185', glow: 'rgba(251,113,133,.18)',
    metric: 'Per event', metricLabel: 'Quick revision',
  },
  {
    title: 'Announcements', subtitle: 'Keep everyone informed',
    description: 'Post updates for one event or the whole campus, with a priority level.',
    icon: Megaphone, accent: '#38bdf8', glow: 'rgba(56,189,248,.2)',
    metric: 'Notices', metricLabel: 'Campus updates',
  },
  {
    title: 'Reports', subtitle: 'See the bigger picture',
    description: 'Registrations, volunteers, attendance, categories and monthly trends at a glance.',
    icon: BarChart3, accent: '#c084fc', glow: 'rgba(192,132,252,.2)',
    metric: 'Live overview', metricLabel: 'Campus activity',
  },
];

export default function ModuleLauncher({ workspace, onOpen }: { workspace: Workspace; onOpen: (w: Workspace) => void }) {
  const active = modules.find((m) => m.title === workspace?.module);
  const eventId = workspace?.eventId ?? '';

  useEffect(() => {
    if (!workspace) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpen(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [workspace, onOpen]);

  const content = {
    Events: <EventsModule />,
    Registrations: <RegistrationsModule initialEventId={eventId} />,
    Volunteers: <VolunteersModule />,
    Attendance: <AttendanceModule />,
    Flashcards: <FlashcardsModule initialEventId={eventId} />,
    Announcements: <AnnouncementsModule />,
    Reports: <ReportsModule />,
  };

  return (
    <section className="mt-12" aria-labelledby="module-launcher-title">
      <Reveal>
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[.2em] text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" /> Your control center
          </span>
          <h2 id="module-launcher-title" className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Explore your workspace</h2>
          <p className="mt-2 max-w-xl text-sm text-slate-400">A single launchpad for everything that brings a campus event to life.</p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {modules.map((module, index) => {
          const Icon = module.icon;
          return (
            <Reveal key={module.title} delay={index * 65} className={index === 6 ? 'sm:col-span-2 xl:col-span-1 xl:col-start-2' : ''}>
              <Tilt3D intensity={9}>
                <button
                  type="button"
                  onClick={() => onOpen({ module: module.title, eventId: '' })}
                  className="module-launch-card group relative flex min-h-[190px] w-full flex-col overflow-hidden rounded-2xl p-5 text-left transition-all duration-300 hover:-translate-y-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                  style={{ '--module-accent': module.accent, '--module-glow': module.glow } as CSSProperties}
                >
                  <div className="module-card-orb" />
                  <div className="relative z-10 flex w-full items-start justify-between">
                    <span className="module-icon-wrap"><Icon className="h-6 w-6" /></span>
                    <span className="module-arrow"><ArrowUpRight className="h-4 w-4" /></span>
                  </div>
                  <div className="relative z-10 mt-auto pt-7">
                    <p className="mb-1 text-xs font-medium" style={{ color: module.accent }}>{module.subtitle}</p>
                    <h3 className="text-xl font-bold text-white">{module.title}</h3>
                    <p className="mt-2 text-xs text-slate-400">{module.metric} <span className="mx-1 text-slate-600">/</span> {module.metricLabel}</p>
                  </div>
                </button>
              </Tilt3D>
            </Reveal>
          );
        })}
      </div>

      {active && (
        <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onOpen(null); }}>
          <div role="dialog" aria-modal="true" aria-label={active.title} className={`module-detail-card glass-card relative flex max-h-[92vh] w-full flex-col rounded-3xl ${active.title === 'Reports' ? 'max-w-5xl' : 'max-w-2xl'}`}>
            <button type="button" onClick={() => onOpen(null)} aria-label="Close module" className="absolute right-4 top-4 z-10 rounded-full border border-slate-700/70 bg-slate-800/70 p-2 text-slate-400 transition hover:text-white"><X className="h-4 w-4" /></button>
            <div className="flex items-center gap-4 p-5 pr-16 sm:p-7 sm:pb-4 sm:pr-16">
              <div className="module-icon-wrap shrink-0" style={{ color: active.accent, background: active.glow }}>
                <active.icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white sm:text-2xl">{active.title}</h3>
                <p className="text-xs text-slate-400">{active.description}</p>
              </div>
            </div>
            <div className="min-h-0 overflow-y-auto px-5 pb-6 sm:px-7">{content[active.title]}</div>
          </div>
        </div>
      )}
    </section>
  );
}

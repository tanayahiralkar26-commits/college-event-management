import { useCallback, useEffect, useState } from 'react';
import { GraduationCap, Sparkles } from 'lucide-react';
import Hero3D from '@/components/Hero3D';
import Reveal from '@/components/Reveal';
import StatsGrid from '@/components/StatsGrid';
import ChartsSection from '@/components/ChartsSection';
import UpcomingEvents from '@/components/UpcomingEvents';
import RecentActivities from '@/components/RecentActivities';
import EventModal from '@/components/EventModal';
import ModuleLauncher, { type ModuleName, type Workspace } from '@/components/ModuleLauncher';
import AnnouncementsFeed from '@/components/AnnouncementsFeed';
import { useDashboardData } from '@/hooks/useDashboardData';
import { useStore } from '@/store/useStore';

export default function App() {
  const { stats, upcomingEvents, activities } = useDashboardData();
  const { update, reset } = useStore();
  const [selectedId, setSelectedId] = useState('');
  const [workspace, setWorkspace] = useState<Workspace>(null);

  // re-render every minute so event statuses and deadlines stay current
  const [, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(timer);
  }, []);

  const openFromModal = useCallback((module: ModuleName, eventId: string) => {
    setSelectedId('');
    setWorkspace({ module, eventId });
  }, []);

  return (
    <div className="dark-bg min-h-screen pb-20">
      <Hero3D
        totalEvents={stats.totalEvents}
        totalRegistrations={stats.totalRegistrations}
        volunteers={stats.volunteers}
        heads={stats.heads}
      />

      <main id="dashboard" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex items-center justify-center gap-3 pt-16">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-emerald-500 shadow-lg shadow-cyan-500/30">
              <GraduationCap className="h-7 w-7 text-slate-950" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">Live Dashboard</h2>
              <p className="text-sm text-slate-400">Everything happening on campus, right now</p>
            </div>
          </div>
        </Reveal>

        <div className="mt-10 space-y-6">
          <Reveal>
            <StatsGrid
              totalEvents={stats.totalEvents}
              upcomingEvents={stats.upcomingEvents}
              totalRegistrations={stats.totalRegistrations}
              activityCount={activities.length}
            />
          </Reveal>

          <ModuleLauncher workspace={workspace} onOpen={setWorkspace} />

          <Reveal>
            <AnnouncementsFeed onViewAll={() => setWorkspace({ module: 'Announcements', eventId: '' })} />
          </Reveal>

          <Reveal>
            <ChartsSection monthly={stats.monthly} categoryDist={stats.categoryDist} />
          </Reveal>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
            <Reveal className="xl:col-span-3">
             <div id="upcoming-events" className="h-full scroll-mt-6">
  <UpcomingEvents events={upcomingEvents} onSelect={(e) => setSelectedId(e.id)} />
</div>
            </Reveal>
            <Reveal className="xl:col-span-2" delay={120}>
              <div className="h-full">
                <RecentActivities activities={activities} onClear={() => update(() => ({ activities: [] }))} />
              </div>
            </Reveal>
          </div>
        </div>
      </main>

      <footer className="mt-16 flex flex-col items-center gap-3 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5" /> ITSA Events — built for campus fest management
        </span>
        <button
          type="button"
          className="underline underline-offset-4 hover:text-cyan-300"
          onClick={() => {
            if (window.confirm('Erase your changes and restore the sample data?')) reset();
          }}
        >
          Reset demo data
        </button>
      </footer>

      <EventModal
        event={upcomingEvents.find((e) => e.id === selectedId) ?? null}
        onClose={() => setSelectedId('')}
        onOpen={openFromModal}
      />
    </div>
  );
}

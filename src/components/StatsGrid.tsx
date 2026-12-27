import { CalendarRange, CalendarCheck2, Users, Activity } from 'lucide-react';
import { useCountUp } from '@/hooks/useCountUp';
import Tilt3D from '@/components/Tilt3D';

interface StatCardProps {
  label: string;
  value: number;
  suffix?: string;
  icon: React.ReactNode;
  accent: string;
  hint: string;
}

function StatCard({ label, value, suffix, icon, accent, hint }: StatCardProps) {
  const animated = useCountUp(value);
  return (
    <Tilt3D intensity={10} className="h-full">
      <div className="glass-card relative h-full overflow-hidden rounded-2xl p-6">
        <div className="tilt-glare" />
        <div
          className="absolute -right-8 -top-8 h-32 w-32 rounded-full blur-2xl opacity-40 transition-transform duration-500 group-hover:scale-150"
          style={{ background: accent }}
        />
        <div className="relative flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-400">{label}</p>
            <p className="mt-2 text-4xl font-bold tracking-tight text-white">
              {animated.toLocaleString()}
              {suffix}
            </p>
            <p className="mt-1 text-xs text-slate-500">{hint}</p>
          </div>
          <div
            className="stat-icon flex h-12 w-12 items-center justify-center rounded-xl text-white shadow-lg"
            style={{ background: accent }}
          >
            {icon}
          </div>
        </div>
      </div>
    </Tilt3D>
  );
}

interface StatsGridProps {
  totalEvents: number;
  upcomingEvents: number;
  totalRegistrations: number;
  activityCount: number;
}

export default function StatsGrid({ totalEvents, upcomingEvents, totalRegistrations, activityCount }: StatsGridProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total Events"
        value={totalEvents}
        icon={<CalendarRange className="h-6 w-6" />}
        accent="linear-gradient(135deg, #06b6d4, #0ea5e9)"
        hint="Across all categories"
      />
      <StatCard
        label="Total Registrations"
        value={totalRegistrations}
        icon={<Users className="h-6 w-6" />}
        accent="linear-gradient(135deg, #10b981, #14b8a6)"
        hint="Students signed up"
      />
            <a href="#upcoming-events" className="block h-full">
        <StatCard
          label="Upcoming Events"
          value={upcomingEvents}
          icon={<CalendarCheck2 className="h-6 w-6" />}
          accent="linear-gradient(135deg, #f59e0b, #f97316)"
          hint="Scheduled ahead"
        />
      </a>
      
      
      <StatCard
        label="Recent Activities"
        value={activityCount}
        icon={<Activity className="h-6 w-6" />}
        accent="linear-gradient(135deg, #f43f5e, #ec4899)"
        hint="Latest feed entries"
      />
    </div>
  );
}

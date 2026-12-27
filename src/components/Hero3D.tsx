import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarRange,
  ChevronDown,
  Crown,
  GraduationCap,
  HeartHandshake,
  Sparkles,
  Users,
} from 'lucide-react';
import Tilt3D from '@/components/Tilt3D';
import { useCountUp } from '@/hooks/useCountUp';

function useParallax() {
  const [p, setP] = useState({ px: 0, py: 0 });

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    if (coarse) {
      let raf = 0;
      const drift = (t: number) => {
        setP({ px: Math.sin(t * 0.00045) * 0.5, py: Math.cos(t * 0.0003) * 0.4 });
        raf = requestAnimationFrame(drift);
      };
      raf = requestAnimationFrame(drift);
      return () => cancelAnimationFrame(raf);
    }

    const onMove = (e: MouseEvent) => {
      setP({
        px: (e.clientX / window.innerWidth - 0.5) * 2,
        py: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return p;
}

const RINGS = [
  { size: 340, border: 'rgba(6,182,212,0.35)', dot: '#22d3ee', glow: '0 0 14px 5px rgba(34,211,238,0.65)', dur: 14, reverse: false },
  { size: 500, border: 'rgba(16,185,129,0.28)', dot: '#34d399', glow: '0 0 14px 5px rgba(52,211,153,0.55)', dur: 22, reverse: true },
  { size: 660, border: 'rgba(148,163,184,0.16)', dot: '#fbbf24', glow: '0 0 14px 5px rgba(251,191,36,0.5)', dur: 30, reverse: false },
];

interface Hero3DProps {
  totalEvents: number;
  totalRegistrations: number;
  volunteers: number;
  heads: number;
}

export default function Hero3D({ totalEvents, totalRegistrations, volunteers, heads }: Hero3DProps) {
  const { px, py } = useParallax();

  const cards = [
    { label: 'Live Events', value: totalEvents, icon: <CalendarRange className="h-5 w-5" />, chip: 'bg-cyan-500/15 text-cyan-300', pos: 'left-[5%] top-[24%]', depth: 46 },
    { label: 'Registrations', value: totalRegistrations, icon: <Users className="h-5 w-5" />, chip: 'bg-emerald-500/15 text-emerald-300', pos: 'right-[5%] top-[30%]', depth: 64 },
    { label: 'Volunteers', value: volunteers, icon: <HeartHandshake className="h-5 w-5" />, chip: 'bg-amber-500/15 text-amber-300', pos: 'left-[8%] bottom-[22%]', depth: 36 },
    { label: 'Club Heads', value: heads, icon: <Crown className="h-5 w-5" />, chip: 'bg-rose-500/15 text-rose-300', pos: 'right-[8%] bottom-[26%]', depth: 54 },
  ];

  return (
    <section className="relative flex min-h-screen flex-col overflow-hidden">
      {/* ambient background: orbs + perspective floor */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="orb orb-cyan" />
        <div className="orb orb-emerald" />
        <div className="orb orb-amber" />
        <div className="grid-floor" />
      </div>

      {/* orbiting rings */}
      <div
        className="orbit-stage z-0"
        style={{ transform: `translate3d(${(px * 18).toFixed(1)}px, ${(py * 14).toFixed(1)}px, 0)` }}
        aria-hidden
      >
        <div className="orbit-plane">
          {RINGS.map((r, i) => (
            <div key={i} className="absolute inset-0 flex items-center justify-center">
              <div
                className="orbit-ring ring-spin"
                style={{
                  width: r.size,
                  height: r.size,
                  borderColor: r.border,
                  animationDuration: `${r.dur}s`,
                  animationDirection: r.reverse ? 'reverse' : 'normal',
                }}
              >
                <span className="orbit-dot" style={{ background: r.dot, boxShadow: r.glow }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* top bar */}
      <header className="relative z-20 flex items-center justify-between px-6 py-6 sm:px-10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-emerald-500 shadow-lg shadow-cyan-500/30">
            <GraduationCap className="h-6 w-6 text-slate-950" />
          </div>
          <span className="text-lg font-bold tracking-wide text-white">ITSA EVENTS</span>
        </div>
        <a
          href="#dashboard"
          className="hidden rounded-full border border-slate-700/60 bg-slate-900/50 px-4 py-2 text-sm text-slate-300 backdrop-blur transition-colors hover:border-cyan-400/40 hover:text-cyan-300 sm:inline-flex"
        >
          Live Dashboard
        </a>
      </header>

      {/* center content */}
      <div
        className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-16 text-center"
        style={{ transform: `translate3d(${(px * -10).toFixed(1)}px, ${(py * -8).toFixed(1)}px, 0)` }}
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-cyan-300">
          <Sparkles className="h-3.5 w-3.5" /> College Event Management
        </span>
        <h1 className="mt-6 max-w-3xl bg-gradient-to-r from-cyan-300 via-teal-200 to-emerald-300 bg-clip-text text-5xl font-extrabold leading-[1.1] tracking-tight text-transparent sm:text-6xl lg:text-7xl">
          Every fest. One stage.
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
          Plan, track and showcase every campus event — registrations, volunteers and analytics in one live command center.
        </p>
        <a
          href="#upcoming-events"
          className="btn-shimmer mt-9 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-slate-950"
        >
          Explore Events <ArrowRight className="h-4 w-4" />
        </a>

        {/* stat cards — mobile grid */}
        <div className="mt-12 grid w-full max-w-md grid-cols-2 gap-3 md:hidden">
          {cards.map((c) => (
            <HeroStatCard key={c.label} {...c} />
          ))}
        </div>
      </div>

      {/* floating stat cards — desktop, parallax layers */}
      <div className="pointer-events-none absolute inset-0 z-10 hidden md:block" aria-hidden={false}>
        {cards.map((c) => (
          <div
            key={c.label}
            className={`absolute ${c.pos} pointer-events-auto`}
            style={{ transform: `translate3d(${(px * c.depth).toFixed(1)}px, ${(py * c.depth * 0.7).toFixed(1)}px, 0)` }}
          >
            <Tilt3D intensity={11}>
              <HeroStatCard {...c} />
            </Tilt3D>
          </div>
        ))}
      </div>

      {/* scroll cue */}
      <a
        href="#dashboard"
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-slate-500 transition-colors hover:text-cyan-300"
        aria-label="Scroll to dashboard"
      >
        <ChevronDown className="h-6 w-6 animate-bounce" />
      </a>
    </section>
  );
}

interface HeroStatCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  chip: string;
}

function HeroStatCard({ label, value, icon, chip }: HeroStatCardProps) {
  const animated = useCountUp(value);
  return (
    <div className="glass-card flex items-center gap-3 rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${chip}`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-xl font-bold leading-tight text-white sm:text-2xl">{animated.toLocaleString()}</p>
        <p className="truncate text-xs text-slate-400">{label}</p>
      </div>
    </div>
  );
}

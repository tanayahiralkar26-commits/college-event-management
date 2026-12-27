import { useRef, type ReactNode } from 'react';

interface Tilt3DProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
}

export default function Tilt3D({ children, className = '', intensity = 8 }: Tilt3DProps) {
  const innerRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = innerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-py * intensity).toFixed(2)}deg) rotateY(${(px * intensity).toFixed(2)}deg) translateZ(6px)`;
    el.style.setProperty('--glare-x', `${((px + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-y', `${((py + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-opacity', '0.12');
  };

  const handleLeave = () => {
    const el = innerRef.current;
    if (!el) return;
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)';
    el.style.setProperty('--glare-opacity', '0');
  };

  return (
    <div className={className} onMouseMove={handleMove} onMouseLeave={handleLeave}>
      <div ref={innerRef} className="tilt-inner h-full w-full">
        <div className="tilt-glare" />
        {children}
      </div>
    </div>
  );
}

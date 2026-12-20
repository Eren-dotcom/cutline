import { useEffect, useState } from 'react';
import { Timer } from 'lucide-react';

export function formatCountdown(ms: number): { days: string; hours: string; minutes: string; seconds: string } {
  const clamped = Math.max(0, ms);
  const totalSec = Math.floor(clamped / 1000);
  return {
    days: String(Math.floor(totalSec / 86400)).padStart(2, '0'),
    hours: String(Math.floor((totalSec % 86400) / 3600)).padStart(2, '0'),
    minutes: String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0'),
    seconds: String(totalSec % 60).padStart(2, '0'),
  };
}

interface CountdownProps {
  deadline: number;
  label?: string;
}

export function Countdown({ deadline, label = 'Time remaining' }: CountdownProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const ms = deadline - now;
  const c = formatCountdown(ms);
  const expired = ms <= 0;

  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900/60 px-5 py-4" data-testid="countdown">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-neutral-400">
        <Timer className="h-3.5 w-3.5" />
        <span>{label}</span>
      </div>
      {expired ? (
        <p className="mt-2 font-mono text-2xl font-bold text-status-error">00:00:00:00 — deadline reached</p>
      ) : (
        <div className="mt-2 flex items-end gap-3 font-mono" aria-label={`${c.days}d ${c.hours}h ${c.minutes}m ${c.seconds}s remaining`}>
          {(
            [
              [c.days, 'days'],
              [c.hours, 'hrs'],
              [c.minutes, 'min'],
              [c.seconds, 'sec'],
            ] as const
          ).map(([v, unit]) => (
            <div key={unit} className="text-center">
              <div className={`text-3xl font-bold tabular-nums leading-none md:text-4xl ${urgentColor(ms)}`}>{v}</div>
              <div className="mt-1 text-[10px] uppercase tracking-widest text-neutral-500">{unit}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function urgentColor(ms: number): string {
  if (ms < 6 * 3600000) return 'text-status-error';
  if (ms < 24 * 3600000) return 'text-amber-400';
  return 'text-burn-400';
}

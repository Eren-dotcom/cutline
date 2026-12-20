import { ShieldAlert } from 'lucide-react';

interface RiskCardViewProps {
  label: string;
  severity: string;
  load: number;
  note: string;
}

const SEVERITY_STYLE: Record<string, { ring: string; text: string; bar: string }> = {
  low: { ring: 'border-emerald-900', text: 'text-emerald-400', bar: 'bg-emerald-500' },
  high: { ring: 'border-amber-900', text: 'text-amber-400', bar: 'bg-amber-500' },
  critical: { ring: 'border-status-error/40', text: 'text-status-error', bar: 'bg-status-error' },
};

export function RiskCardView({ label, severity, load, note }: RiskCardViewProps) {
  const s = SEVERITY_STYLE[severity] ?? SEVERITY_STYLE.high;
  const clamped = Math.min(100, Math.max(0, load));
  return (
    <div className={`rounded-xl border ${s.ring} bg-neutral-900/50 p-5`} data-testid="risk-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert className={`h-4 w-4 ${s.text}`} />
          <h3 className="text-sm font-semibold text-neutral-200">{label}</h3>
        </div>
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${s.text} border-current`}>
          {severity}
        </span>
      </div>
      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-neutral-800">
        <div className={`h-full rounded-full ${s.bar} transition-[width] duration-500`} style={{ width: `${clamped}%` }} />
      </div>
      <p className="mt-2 font-mono text-xs tabular-nums text-neutral-500">risk load {clamped}/100</p>
      <p className="mt-2 text-sm leading-relaxed text-neutral-400">{note}</p>
    </div>
  );
}

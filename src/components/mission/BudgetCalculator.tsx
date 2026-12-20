import { Coins, Trophy } from 'lucide-react';
import { useMission } from '@/lib/missionContext';

interface BudgetCalculatorProps {
  teamSize: number;
  hoursPerDay: number;
  budget: number;
  prize: number;
}

export function BudgetCalculator({ teamSize, hoursPerDay, budget, prize }: BudgetCalculatorProps) {
  const { profile, setProfile, deadline, now } = useMission();
  const daysLeft = Math.max(1, Math.ceil((deadline - now) / 86400000));
  const effortHours = teamSize * hoursPerDay * daysLeft;
  const costPerPersonDay = 40;
  const totalCost = teamSize * hoursPerDay * daysLeft * (costPerPersonDay / 8);
  const runwayDays = totalCost > 0 ? Math.floor((budget / totalCost) * daysLeft) : daysLeft;
  const expectedValue = prize > 0 && totalCost > 0 ? Math.round((prize / Math.max(totalCost, 1)) * 100) : 0;
  const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });

  return (
    <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-5" data-testid="budget">
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-400">Budget &amp; prize calculator</h2>
        <Coins className="h-4 w-4 text-burn-500" />
      </div>

      <div className="mt-4 space-y-4">
        <Slider label="Team size" value={profile.teamSize} min={1} max={20} step={1} unit="people" onChange={(v) => setProfile({ teamSize: v })} />
        <Slider label="Hours / day" value={profile.hoursPerDay} min={1} max={16} step={1} unit="h" onChange={(v) => setProfile({ hoursPerDay: v })} />
        <Slider label="Budget" value={profile.budget} min={0} max={100000} step={500} unit="$" onChange={(v) => setProfile({ budget: v })} />
        <Slider label="Prize value" value={profile.prize} min={0} max={250000} step={500} unit="$" onChange={(v) => setProfile({ prize: v })} icon={<Trophy className="h-3 w-3" />} />
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 font-mono">
        <Stat label="Effort left" value={`${fmt(effortHours)} h`} />
        <Stat label="Est. cost" value={`$${fmt(Math.round(totalCost))}`} />
        <Stat label="Runway" value={runwayDays >= daysLeft ? `${daysLeft}+ d` : `${runwayDays} d`} />
        <Stat
          label="Expected value"
          value={prize > 0 ? `${expectedValue}%` : '—'}
          tone={expectedValue >= 200 ? 'text-emerald-400' : expectedValue >= 100 ? 'text-burn-400' : 'text-status-error'}
        />
      </dl>
      <p className="mt-3 text-[11px] leading-relaxed text-neutral-600">
        Cost assumes ${costPerPersonDay} per person-day. Runway is how long the budget covers the plan at the current burn.
      </p>
    </section>
  );
}

function Stat({ label, value, tone = 'text-neutral-100' }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2">
      <dt className="text-[10px] uppercase tracking-widest text-neutral-500">{label}</dt>
      <dd className={`mt-0.5 text-lg font-bold tabular-nums ${tone}`}>{value}</dd>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  icon,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  icon?: React.ReactNode;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <div className="flex items-center justify-between text-xs text-neutral-400">
        <span className="flex items-center gap-1">
          {icon}
          {label}
        </span>
        <span className="font-mono font-semibold tabular-nums text-neutral-200">
          {unit === '$' ? `$${value.toLocaleString('en-US')}` : `${value}${unit === 'h' ? ' h' : unit === 'people' ? ' ppl' : unit}`}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1.5 w-full accent-burn-500"
      />
    </label>
  );
}

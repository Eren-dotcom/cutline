import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { BudgetProfile, Preset } from '@/lib/types';

interface BriefComposerProps {
  presets: Preset[];
  onGenerate: (brief: string, deadline: number, city: string, profile: BudgetProfile) => void;
}

function defaultDeadline(daysFromNow: number): string {
  const d = new Date(Date.now() + daysFromNow * 86400000);
  d.setMinutes(0, 0, 0);
  return toLocalInputValue(d);
}

function toLocalInputValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function BriefComposer({ presets, onGenerate }: BriefComposerProps) {
  const [presetId, setPresetId] = useState<string>(presets[0].id);
  const [brief, setBrief] = useState(presets[0].brief);
  const [city, setCity] = useState(presets[0].city);
  const [profile, setProfile] = useState<BudgetProfile>(presets[0].profile);
  const [deadline, setDeadline] = useState<string>(defaultDeadline(presets[0].days));

  const pickPreset = (p: Preset) => {
    setPresetId(p.id);
    setBrief(p.brief);
    setCity(p.city);
    setProfile(p.profile);
    setDeadline(defaultDeadline(p.days));
  };

  const canGenerate = useMemo(() => brief.trim().length > 0 && deadline.length > 0, [brief, deadline]);

  const submit = () => {
    if (!canGenerate) return;
    const ts = new Date(deadline).getTime();
    onGenerate(brief, Number.isNaN(ts) ? Date.now() + 86400000 : ts, city, profile);
  };

  return (
    <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-5 md:p-7" data-testid="brief-composer">
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-400">New mission brief</h2>

      <div className="mt-4 flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.id}
            onClick={() => pickPreset(p)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              presetId === p.id
                ? 'border-burn-500 bg-burn-950/60 text-burn-400'
                : 'border-neutral-700 text-neutral-400 hover:border-neutral-500 hover:text-neutral-200'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <textarea
        value={brief}
        onChange={(e) => setBrief(e.target.value)}
        rows={7}
        placeholder="Paste any goal, hackathon brief, trip plan or product launch…"
        className="mt-4 w-full resize-y rounded-lg border border-neutral-700 bg-neutral-950 p-4 text-sm leading-relaxed text-neutral-100 placeholder:text-neutral-600 focus:border-burn-500 focus:outline-none"
      />

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="text-xs text-neutral-400">Deadline</span>
          <input
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 font-mono text-sm text-neutral-100 focus:border-burn-500 focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="text-xs text-neutral-400">City (for live weather)</span>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 focus:border-burn-500 focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="text-xs text-neutral-400">Budget ($)</span>
          <input
            type="number"
            min={0}
            value={profile.budget}
            onChange={(e) => setProfile({ ...profile, budget: Math.max(0, Number(e.target.value) || 0) })}
            className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 font-mono text-sm text-neutral-100 focus:border-burn-500 focus:outline-none"
          />
        </label>
      </div>

      <button
        onClick={submit}
        disabled={!canGenerate}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-burn-600 px-5 py-3 text-sm font-semibold text-neutral-50 transition hover:bg-burn-500 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:px-8"
      >
        <Sparkles className="h-4 w-4" />
        Generate Mission
      </button>
      <p className="mt-3 text-xs text-neutral-600">
        The planner turns your brief into an OpenUI Lang program — a live dashboard, not a chat reply.
      </p>
    </section>
  );
}

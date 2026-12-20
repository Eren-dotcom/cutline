import { Check, Circle } from 'lucide-react';
import type { PlannedMilestone } from '@/lib/planner';

interface MilestoneTimelineProps {
  startAt: number;
  deadline: number;
  now: number;
  renderNode?: (value: unknown) => React.ReactNode;
}

export function MilestoneTimeline({ startAt, deadline, now, renderNode }: MilestoneTimelineProps) {
  const total = Math.max(1, deadline - startAt);
  const pct = Math.min(100, Math.max(0, ((now - startAt) / total) * 100));
  return (
    <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-5" data-testid="milestones">
      <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-400">Milestone timeline</div>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-neutral-800">
        <div
          className="h-full rounded-full bg-burn-500 transition-[width] duration-1000"
          style={{ width: `${pct}%` }}
          data-testid="mission-progress"
        />
      </div>
      <ol className="mt-4 space-y-0">{renderNode ? renderNode(null) : null}</ol>
    </section>
  );
}

interface MilestoneItemProps {
  label: string;
  at: number;
  passed?: boolean;
}

export function MilestoneItem({ label, at, passed }: MilestoneItemProps) {
  return (
    <li className="relative flex gap-3 pb-4 last:pb-0">
      <span className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
        {passed ? (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-burn-500">
            <Check className="h-3 w-3 text-neutral-950" strokeWidth={3} />
          </span>
        ) : (
          <Circle className="h-5 w-5 text-neutral-700" strokeWidth={2.5} />
        )}
        <span className="absolute left-1/2 top-5 h-[calc(100%-1rem)] w-px -translate-x-1/2 bg-neutral-800 last:hidden" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className={`text-sm font-medium ${passed ? 'text-neutral-200' : 'text-neutral-400'}`}>{label}</p>
        <p className="font-mono text-xs text-neutral-500">{new Date(at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
      </div>
    </li>
  );
}

export type { PlannedMilestone };

import { Flame } from 'lucide-react';
import { Countdown } from './Countdown';

interface MissionHeaderProps {
  title: string;
  statement: string;
  deadline: number;
  renderNode?: (value: unknown) => React.ReactNode;
}

export function MissionHeader({ title, statement, deadline, renderNode }: MissionHeaderProps) {
  return (
    <header className="rounded-xl border border-neutral-800 bg-gradient-to-b from-neutral-900 to-neutral-950 p-5 md:p-7">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-burn-500">
            <Flame className="h-4 w-4" />
            <span>Mission Control</span>
          </div>
          <h1 className="mt-2 truncate text-2xl font-bold tracking-tight text-neutral-50 md:text-3xl" title={title}>
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-400">{statement}</p>
        </div>
        <div className="shrink-0 md:w-80">
          <Countdown deadline={deadline} />
        </div>
      </div>
      {renderNode ? <div className="mt-6 grid gap-5 lg:grid-cols-2">{renderNode(null)}</div> : null}
    </header>
  );
}

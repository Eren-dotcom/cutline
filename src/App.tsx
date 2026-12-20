import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, ChevronDown, Code2, Rocket, RotateCcw } from 'lucide-react';
import { Renderer } from '@openuidev/react-lang';
import { missionLibrary } from '@/missionLibrary';
import { generateProgram, planMission, uid } from '@/lib/planner';
import { MissionContext, type MissionContextValue } from '@/lib/missionContext';
import { PRESETS, type BudgetProfile, type MissionState, type TaskStatus } from '@/lib/types';
import { BriefComposer } from '@/components/BriefComposer';

const STORAGE_KEY = 'mission-control-state-v1';

function loadMission(): MissionState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MissionState;
    if (!parsed || typeof parsed.title !== 'string' || !Array.isArray(parsed.tasks)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export default function App() {
  const [mission, setMission] = useState<MissionState | null>(loadMission);
  const [now, setNow] = useState(() => Date.now());
  const [showLang, setShowLang] = useState(false);
  const dashboardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (mission) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mission));
    }
  }, [mission]);

  const ctx: MissionContextValue = useMemo<MissionContextValue>(() => {
    const fallback: MissionState = mission ?? {
      brief: '',
      presetId: 'custom',
      title: '',
      statement: '',
      city: 'San Francisco',
      deadline: Date.now() + 86400000,
      startAt: Date.now(),
      tasks: [],
      profile: { teamSize: 4, hoursPerDay: 8, budget: 500, prize: 10000 },
    };
    return {
      now,
      deadline: fallback.deadline,
      startAt: fallback.startAt,
      tasks: fallback.tasks,
      profile: fallback.profile,
      addTask: (status: TaskStatus, text = 'New task') =>
        setMission((m) => (m ? { ...m, tasks: [...m.tasks, { id: uid(), text, status }] } : m)),
      renameTask: (id: string, text: string) =>
        setMission((m) => (m ? { ...m, tasks: m.tasks.map((t) => (t.id === id ? { ...t, text } : t)) } : m)),
      moveTask: (id: string, to: TaskStatus) =>
        setMission((m) => (m ? { ...m, tasks: m.tasks.map((t) => (t.id === id ? { ...t, status: to } : t)) } : m)),
      cycleTask: (id: string) =>
        setMission((m) => {
          if (!m) return m;
          const order: TaskStatus[] = ['todo', 'doing', 'done'];
          return {
            ...m,
            tasks: m.tasks.map((t) =>
              t.id === id ? { ...t, status: order[(order.indexOf(t.status) + 1) % order.length] } : t,
            ),
          };
        }),
      deleteTask: (id: string) => setMission((m) => (m ? { ...m, tasks: m.tasks.filter((t) => t.id !== id) } : m)),
      setProfile: (patch: Partial<BudgetProfile>) =>
        setMission((m) => (m ? { ...m, profile: { ...m.profile, ...patch } } : m)),
    };
  }, [mission, now]);

  const generate = useCallback(
    (brief: string, deadline: number, city: string, profile: BudgetProfile) => {
      const next = planMission({ brief, deadline, now: Date.now(), city, profile });
      setMission(next);
      window.setTimeout(() => dashboardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    },
    [],
  );

  const program = useMemo(() => (mission ? generateProgram(mission, now) : null), [mission, now]);

  return (
    <MissionContext.Provider value={ctx}>
      <div className="min-h-screen bg-neutral-950 text-neutral-200">
        <div className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-12">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-burn-600">
                <Flame className="h-5 w-5 text-neutral-50" />
              </span>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-neutral-50">Mission Control, Not Chat</h1>
                <p className="text-xs text-neutral-500">Paste a brief. Get a live dashboard, not a chat log.</p>
              </div>
            </div>
            {mission && (
              <button
                onClick={() => {
                  setMission(null);
                  localStorage.removeItem(STORAGE_KEY);
                }}
                className="flex items-center gap-1.5 rounded-md border border-neutral-700 px-3 py-1.5 text-xs text-neutral-400 transition hover:border-burn-500 hover:text-burn-400"
              >
                <RotateCcw className="h-3 w-3" />
                New mission
              </button>
            )}
          </div>

          {!mission ? (
            <BriefComposer presets={PRESETS} onGenerate={generate} />
          ) : (
            <div ref={dashboardRef} className="space-y-5">
              <Renderer response={program} library={missionLibrary} />

              <div className="rounded-xl border border-neutral-800 bg-neutral-900/50">
                <button
                  onClick={() => setShowLang((v) => !v)}
                  className="flex w-full items-center justify-between px-5 py-3 text-sm text-neutral-300 transition hover:text-burn-400"
                >
                  <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest">
                    <Code2 className="h-4 w-4 text-burn-500" />
                    View OpenUI Lang
                  </span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${showLang ? 'rotate-180' : ''}`} />
                </button>
                {showLang && (
                  <pre className="overflow-auto border-t border-neutral-800 bg-neutral-950 p-4 font-mono text-xs leading-relaxed text-emerald-300/90 max-h-96">
                    {program}
                  </pre>
                )}
              </div>

              <p className="flex items-center justify-center gap-2 pb-4 text-center text-[11px] text-neutral-600">
                <Rocket className="h-3 w-3" />
                Dashboard generated as an OpenUI Lang program by a deterministic client-side planner — no server, no fake AI.
              </p>
            </div>
          )}
        </div>
      </div>
    </MissionContext.Provider>
  );
}

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useMission } from '@/lib/missionContext';
import type { Task, TaskStatus } from '@/lib/types';

interface TaskBoardProps {
  title: string;
  renderNode?: (value: unknown) => React.ReactNode;
}

export function TaskBoard({ title, renderNode }: TaskBoardProps) {
  const { addTask } = useMission();
  const [newTask, setNewTask] = useState('');

  const submit = () => {
    const text = newTask.trim();
    if (!text) return;
    addTask('todo', text);
    setNewTask('');
  };

  return (
    <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-5 lg:col-span-2" data-testid="task-board">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-400">{title}</h2>
        <div className="flex gap-2">
          <input
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="Add a task…"
            className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-burn-500 focus:outline-none sm:w-64"
          />
          <button
            onClick={submit}
            className="flex items-center gap-1 rounded-md bg-burn-600 px-3 py-1.5 text-sm font-medium text-neutral-50 transition hover:bg-burn-500"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">{renderNode ? renderNode(null) : null}</div>
    </section>
  );
}

interface TaskColumnProps {
  title: string;
  status: string;
  renderNode?: (value: unknown) => React.ReactNode;
}

const COLUMN_ACCENT: Record<string, string> = {
  todo: 'border-t-neutral-600',
  doing: 'border-t-burn-500',
  done: 'border-t-emerald-500',
};

export function TaskColumnView({ title, status, renderNode }: TaskColumnProps) {
  return (
    <div className={`rounded-lg border border-t-2 ${COLUMN_ACCENT[status] ?? 'border-t-neutral-600'} border-neutral-800 bg-neutral-900/70 p-3`} data-status={status}>
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">{title}</h3>
      </div>
      <ul className="mt-3 space-y-2">{renderNode ? renderNode(null) : null}</ul>
    </div>
  );
}

interface TaskItemProps {
  text: string;
  status: string;
}

const NEXT_STATUS: Record<string, TaskStatus> = { todo: 'doing', doing: 'done', done: 'todo' };

export function TaskItemView({ text, status }: TaskItemProps) {
  const { tasks, moveTask, deleteTask } = useMission();
  const task = tasks.find((t: Task) => t.text === text && t.status === status);

  const done = status === 'done';
  return (
    <li className="group flex items-center gap-2">
      <button
        onClick={() => task && moveTask(task.id, NEXT_STATUS[status] ?? 'doing')}
        title="Click to move forward"
        className={`flex-1 rounded-md border px-3 py-2 text-left text-sm transition ${
          done
            ? 'border-emerald-900 bg-emerald-950/40 text-neutral-500 line-through'
            : status === 'doing'
              ? 'border-burn-900 bg-burn-950/30 text-neutral-100 hover:border-burn-600'
              : 'border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-burn-600'
        }`}
      >
        {text}
      </button>
      <button
        onClick={() => task && deleteTask(task.id)}
        title="Delete task"
        className="rounded-md border border-transparent p-1.5 text-neutral-600 opacity-0 transition group-hover:opacity-100 hover:border-neutral-700 hover:text-status-error"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </li>
  );
}

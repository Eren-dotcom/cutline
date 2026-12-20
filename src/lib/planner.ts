import { PRESETS, type BudgetProfile, type MissionState, type Task, type TaskStatus } from './types';

export function uid(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function esc(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ');
}

function titleFromBrief(brief: string): { title: string; statement: string } {
  const firstLine = (brief.trim().split(/\r?\n/).find((l) => l.trim().length > 0) || 'Untitled mission').trim();
  const title = firstLine.length > 64 ? `${firstLine.slice(0, 63)}…` : firstLine;
  const rest = brief
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((l) => l.trim())
    .filter(Boolean)
    .join(' ');
  const statement = (rest.length > 160 ? `${rest.slice(0, 159)}…` : rest) || 'No further details in the brief.';
  return { title, statement };
}

function seedTasks(brief: string, days: number, hasBudget: boolean): Task[] {
  const lower = brief.toLowerCase();
  const tasks: { text: string; status: TaskStatus }[] = [{ text: 'Break the brief into concrete deliverables', status: 'done' }];
  if (lower.includes('demo') || lower.includes('pitch') || lower.includes('hackathon')) {
    tasks.push({ text: 'Draft the demo script and pitch outline', status: 'doing' });
  }
  if (lower.includes('launch') || lower.includes('landing') || lower.includes('press') || lower.includes('pricing')) {
    tasks.push({ text: 'Ship the landing page and launch notes', status: 'doing' });
  }
  if (lower.includes('trip') || lower.includes('flight') || lower.includes('hotel') || lower.includes('travel')) {
    tasks.push({ text: 'Book flights and accommodation', status: 'doing' });
  }
  tasks.push({ text: days <= 3 ? 'Daily 15-minute sync on blockers' : 'Weekly checkpoint against the deadline', status: 'todo' });
  if (hasBudget) {
    tasks.push({ text: 'Review spend against budget before the deadline', status: 'todo' });
  }
  return tasks.map((t) => ({ id: uid(), text: t.text, status: t.status }));
}

export interface PlanInput {
  brief: string;
  deadline: number;
  now: number;
  city: string;
  profile: BudgetProfile;
}

export function planMission(input: PlanInput): MissionState {
  const { brief, deadline, now, city, profile } = input;
  const { title, statement } = titleFromBrief(brief);
  return {
    brief,
    presetId: 'custom',
    title,
    statement,
    city,
    deadline,
    startAt: now,
    tasks: seedTasks(brief, Math.max(1, Math.round((deadline - now) / 86400000)), profile.budget > 0),
    profile,
  };
}

export interface PlannedMilestone {
  label: string;
  at: number;
  passed: boolean;
}

const MILESTONE_FRACTIONS = [0.25, 0.5, 0.75, 1];
const MILESTONE_LABELS = ['First milestone', 'Halfway checkpoint', 'Final stretch begins', 'Deadline — mission complete'];

export function planMilestones(state: MissionState, now: number): PlannedMilestone[] {
  const total = Math.max(1, state.deadline - state.startAt);
  return MILESTONE_FRACTIONS.map((f, i) => ({
    label: MILESTONE_LABELS[i],
    at: state.startAt + total * f,
    passed: state.startAt + total * f <= now,
  }));
}

export function generateProgram(state: MissionState, now: number): string {
  const lines: string[] = [];
  const msLeft = Math.max(0, state.deadline - now);
  const hoursLeft = Math.floor(msLeft / 3600000);
  const daysLeft = Math.max(1, Math.floor(msLeft / 86400000));
  const totalHours = Math.max(1, Math.round((state.deadline - state.startAt) / 3600000));
  const hoursPct = Math.min(100, Math.round((hoursLeft / totalHours) * 100));
  const urgent = hoursPct <= 25;
  const effortHours = Math.round(state.profile.teamSize * state.profile.hoursPerDay * daysLeft);
  const dailyBurn = Math.round(state.profile.budget / daysLeft);
  const evRatio = state.profile.prize / Math.max(1, state.profile.budget);
  const riskLoad = Math.round(
    Math.min(100, (urgent ? 40 : 15) + (state.profile.budget < 100 ? 15 : 5) + (evRatio < 1 ? 20 : 0) + (state.profile.hoursPerDay > 10 ? 15 : 0)),
  );
  const queued = state.tasks.filter((t) => t.status === 'todo').length;
  const active = state.tasks.filter((t) => t.status === 'doing').length;
  const severity = riskLoad >= 60 ? 'critical' : riskLoad >= 35 ? 'high' : 'low';

  lines.push(
    `root = MissionHeader("${esc(state.title)}", "${esc(state.statement)}", ${state.deadline}, [timeline, board, budget, risks, live])`,
  );
  MILESTONE_LABELS.forEach((label, i) => {
    const at = Math.round(state.startAt + (state.deadline - state.startAt) * MILESTONE_FRACTIONS[i]);
    lines.push(`m${i + 1} = Milestone("${label}", ${at}, ${at <= now})`);
  });
  lines.push(`timeline = MilestoneTimeline(${state.startAt}, ${state.deadline}, ${now}, [m1, m2, m3, m4])`);
  lines.push(`board = TaskBoard("Mission tasks", [todoCol, doingCol, doneCol])`);
  const titles = { todo: 'To do', doing: 'Doing', done: 'Done' } as const;
  (['todo', 'doing', 'done'] as TaskStatus[]).forEach((status) => {
    const items = state.tasks.filter((t) => t.status === status);
    const refs = items.map((_, i) => `${status}Task${i + 1}`);
    lines.push(`${status}Col = TaskColumn("${titles[status]}", "${status}", [${refs.join(', ')}])`);
    items.forEach((t, i) => {
      lines.push(`${status}Task${i + 1} = TaskItem("${esc(t.text)}", "${status}")`);
    });
  });
  lines.push(
    `budget = BudgetCalculator(${state.profile.teamSize}, ${state.profile.hoursPerDay}, ${state.profile.budget}, ${state.profile.prize})`,
  );
  lines.push(`burn = ${dailyBurn}`);
  lines.push(`effort = ${effortHours}`);
  lines.push(
    `riskCard = RiskCard("Execution risk", "${severity}", ${riskLoad}, "${esc(`Team has ${hoursLeft} hours left, ${queued} tasks queued, ${active} in progress.`)}")`,
  );
  lines.push(`risks = [riskCard]`);
  lines.push(`live = LiveDataWidget("${esc(state.city)}")`);
  return lines.join('\n');
}

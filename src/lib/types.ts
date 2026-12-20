export type TaskStatus = 'todo' | 'doing' | 'done';

export interface Task {
  id: string;
  text: string;
  status: TaskStatus;
}

export interface BudgetProfile {
  teamSize: number;
  hoursPerDay: number;
  budget: number;
  prize: number;
}

export interface MissionState {
  brief: string;
  presetId: string;
  title: string;
  statement: string;
  city: string;
  deadline: number;
  startAt: number;
  tasks: Task[];
  profile: BudgetProfile;
}

export interface Preset {
  id: string;
  label: string;
  brief: string;
  days: number;
  city: string;
  profile: BudgetProfile;
}

export const PRESETS: Preset[] = [
  {
    id: 'hackathon',
    label: 'Hackathon sprint',
    brief:
      'Hackathon sprint: ship a working AI demo in 48 hours.\nTeam of 4, demo video and live pitch on day two.\nJudge criteria: working product, polish, and a clear story.',
    days: 2,
    city: 'San Francisco',
    profile: { teamSize: 4, hoursPerDay: 8, budget: 500, prize: 10000 },
  },
  {
    id: 'launch',
    label: 'Product launch',
    brief:
      'Product launch: take the beta to a public 1.0 in two weeks.\nLanding page, pricing page, press notes, and onboarding flow.\nTeam of 6 across design, backend and marketing. Revenue target 120k.',
    days: 14,
    city: 'New York',
    profile: { teamSize: 6, hoursPerDay: 6, budget: 25000, prize: 120000 },
  },
  {
    id: 'trip',
    label: 'Trip',
    brief:
      'Trip to Tokyo for 10 days with a friend.\nBook flights and a hotel near Shinjuku, plan rainy-day backups.\nBudget 3500 total, want one big splurge dinner and a day trip.',
    days: 30,
    city: 'Tokyo',
    profile: { teamSize: 2, hoursPerDay: 2, budget: 3500, prize: 0 },
  },
];

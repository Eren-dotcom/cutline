import { createContext, useContext } from 'react';
import type { BudgetProfile, Task, TaskStatus } from './types';

export interface MissionContextValue {
  now: number;
  deadline: number;
  startAt: number;
  tasks: Task[];
  addTask: (status: TaskStatus, text?: string) => void;
  renameTask: (id: string, text: string) => void;
  moveTask: (id: string, to: TaskStatus) => void;
  cycleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  profile: BudgetProfile;
  setProfile: (patch: Partial<BudgetProfile>) => void;
}

export const MissionContext = createContext<MissionContextValue | null>(null);

export function useMission(): MissionContextValue {
  const ctx = useContext(MissionContext);
  if (!ctx) throw new Error('MissionContext is missing: OpenUI mission components must render inside the mission provider.');
  return ctx;
}

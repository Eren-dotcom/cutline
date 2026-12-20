import { createParser } from '@openuidev/react-lang';
import { missionLibrary } from '../src/missionLibrary';
import { generateProgram } from '../src/lib/planner';
import type { MissionState } from '../src/lib/types';

const state: MissionState = {
  brief: 'Hackathon sprint: ship a demo',
  presetId: 'custom',
  title: 'Hackathon sprint: ship a demo',
  statement: 'Team of 4, demo video and live pitch.',
  city: 'San Francisco',
  deadline: Date.now() + 36 * 3600000,
  startAt: Date.now() - 6 * 3600000,
  tasks: [
    { id: '1', text: 'Break the brief down', status: 'done' },
    { id: '2', text: 'Draft pitch', status: 'doing' },
    { id: '3', text: 'Daily sync', status: 'todo' },
  ],
  profile: { teamSize: 4, hoursPerDay: 8, budget: 500, prize: 10000 },
};

const program = generateProgram(state, Date.now());
console.log('--- PROGRAM ---');
console.log(program);
console.log('--- PARSE ---');
const parser = createParser(missionLibrary.toJSONSchema(), missionLibrary.root);
const result = parser.parse(program);
console.log('root typeName:', result.root?.typeName);
console.log('errors:', JSON.stringify(result.meta.errors, null, 2));
console.log('incomplete:', result.meta.incomplete, 'unresolved:', result.meta.unresolved, 'orphaned:', result.meta.orphaned);
console.log('statementCount:', result.meta.statementCount);

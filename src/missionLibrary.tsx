import { defineComponent, createLibrary } from '@openuidev/react-lang';
import { z } from 'zod/v4';
import {
  MissionHeader,
  Countdown,
  MilestoneTimeline,
  MilestoneItem,
  TaskBoard,
  TaskColumnView,
  TaskItemView,
  BudgetCalculator,
  RiskCardView,
  LiveDataWidget,
} from '@/components/mission';

const Milestone = defineComponent({
  name: 'Milestone',
  description: 'One milestone on the timeline. at is epoch ms; passed=true marks milestones already reached.',
  props: z.object({
    label: z.string(),
    at: z.number(),
    passed: z.boolean().optional(),
  }),
  component: ({ props }) => <MilestoneItem label={props.label} at={props.at} passed={props.passed} />,
});

const TaskItem = defineComponent({
  name: 'TaskItem',
  description: 'One task row. status must be todo, doing or done. Clicking moves it forward through the board.',
  props: z.object({
    text: z.string(),
    status: z.string(),
  }),
  component: ({ props }) => <TaskItemView text={props.text} status={props.status} />,
});

const TaskColumn = defineComponent({
  name: 'TaskColumn',
  description: 'One column of the task board. status must be todo, doing or done. children is an array of TaskItem.',
  props: z.object({
    title: z.string(),
    status: z.string(),
    children: z.array(TaskItem.ref),
  }),
  component: ({ props, renderNode }) => <TaskColumnView title={props.title} status={props.status} renderNode={renderNode} />,
});

export const missionLibrary = createLibrary({
  root: 'MissionHeader',
  components: [
    defineComponent({
      name: 'MissionHeader',
      description:
        'Full-width mission banner: title, one-sentence statement, and a live countdown to the deadline. children takes the dashboard sections to render below it.',
      props: z.object({
        title: z.string(),
        statement: z.string(),
        deadline: z.number(),
        children: z.array(z.unknown()).optional(),
      }),
      component: ({ props, renderNode }) => (
        <MissionHeader title={props.title} statement={props.statement} deadline={props.deadline} renderNode={renderNode} />
      ),
    }),
    defineComponent({
      name: 'Countdown',
      description: 'Large live ticking countdown to an absolute epoch timestamp in milliseconds. Ticks every second.',
      props: z.object({
        deadline: z.number(),
        label: z.string().optional(),
      }),
      component: ({ props }) => <Countdown deadline={props.deadline} label={props.label} />,
    }),
    Milestone,
    defineComponent({
      name: 'MilestoneTimeline',
      description: 'Vertical mission timeline between a start and deadline. children is a chronological array of Milestone.',
      props: z.object({
        startAt: z.number(),
        deadline: z.number(),
        now: z.number(),
        children: z.array(Milestone.ref),
      }),
      component: ({ props, renderNode }) => (
        <MilestoneTimeline startAt={props.startAt} deadline={props.deadline} now={props.now} renderNode={renderNode} />
      ),
    }),
    TaskItem,
    TaskColumn,
    defineComponent({
      name: 'TaskBoard',
      description: 'Editable mission task board. children is an array of TaskColumn, one per status.',
      props: z.object({
        title: z.string(),
        children: z.array(TaskColumn.ref),
      }),
      component: ({ props, renderNode }) => <TaskBoard title={props.title} renderNode={renderNode} />,
    }),
    defineComponent({
      name: 'BudgetCalculator',
      description:
        'Interactive budget panel with sliders for teamSize, hoursPerDay, budget and prize. Recomputes total cost, runway and expected value live.',
      props: z.object({
        teamSize: z.number(),
        hoursPerDay: z.number(),
        budget: z.number(),
        prize: z.number(),
      }),
      component: ({ props }) => (
        <BudgetCalculator teamSize={props.teamSize} hoursPerDay={props.hoursPerDay} budget={props.budget} prize={props.prize} />
      ),
    }),
    defineComponent({
      name: 'RiskCard',
      description: 'Mission risk gauge. severity must be low, high or critical; load is 0-100.',
      props: z.object({
        label: z.string(),
        severity: z.string(),
        load: z.number(),
        note: z.string(),
      }),
      component: ({ props }) => <RiskCardView label={props.label} severity={props.severity} load={props.load} note={props.note} />,
    }),
    defineComponent({
      name: 'LiveDataWidget',
      description: 'Live weather for a city from Open-Meteo (no key needed) with a refresh button, plus a Monid data plug-in panel.',
      props: z.object({
        city: z.string(),
      }),
      component: ({ props }) => <LiveDataWidget city={props.city} />,
    }),
  ],
});

/**
 * Workout cards — phone-first daily sessions.
 * Add Pull / Legs (or another date) by appending another WorkoutCard.
 */

export interface WorkoutExercise {
  id: string;
  number: number;
  name: string;
  cue: string;
  sets: number;
  reps: string;
  restLabel: string;
  /** Timer target in seconds. Ranges use the top of the window. */
  restSeconds: number;
  /** Heavy compound: warm accent border + tinted number badge. */
  accent: boolean;
}

export interface WorkoutGroup {
  name: string;
  exercises: WorkoutExercise[];
}

export interface WorkoutCard {
  id: string;
  date: string;
  eyebrow: string;
  title: string;
  dateLabel: string;
  subtitle: string;
  groups: WorkoutGroup[];
  restCue: {
    eyebrow: string;
    copy: string;
  };
}

export const pushDay20261226: WorkoutCard = {
  id: 'push-2026-12-26',
  date: '2026-12-26',
  eyebrow: 'WORKOUT CARD',
  title: 'Push Day',
  dateLabel: 'Sat, Dec 26',
  subtitle: 'Chest · Shoulders · Triceps · 6 exercises',
  groups: [
    {
      name: 'Chest',
      exercises: [
        {
          id: 'bench-press',
          number: 1,
          name: 'Bench Press',
          cue: 'Heavy lead lift',
          sets: 4,
          reps: '5–6',
          restLabel: 'Rest ~2 min',
          restSeconds: 120,
          accent: true
        },
        {
          id: 'incline-db-press',
          number: 2,
          name: 'Incline Dumbbell Press',
          cue: 'Upper chest focus',
          sets: 3,
          reps: '8–10',
          restLabel: 'Rest ~2 min',
          restSeconds: 120,
          accent: true
        }
      ]
    },
    {
      name: 'Shoulders',
      exercises: [
        {
          id: 'seated-db-shoulder-press',
          number: 3,
          name: 'Seated DB Shoulder Press',
          cue: 'Controlled press',
          sets: 3,
          reps: '8–10',
          restLabel: 'Rest ~2 min',
          restSeconds: 120,
          accent: true
        },
        {
          id: 'lateral-raises',
          number: 4,
          name: 'Lateral Raises',
          cue: 'Side delts, strict form',
          sets: 3,
          reps: '12–15',
          restLabel: 'Rest 60–90s',
          restSeconds: 90,
          accent: false
        }
      ]
    },
    {
      name: 'Triceps',
      exercises: [
        {
          id: 'rope-pushdowns',
          number: 5,
          name: 'Rope Pushdowns',
          cue: 'Full lockout at bottom',
          sets: 3,
          reps: '10–12',
          restLabel: 'Rest 60–90s',
          restSeconds: 90,
          accent: false
        },
        {
          id: 'overhead-tricep-extensions',
          number: 6,
          name: 'Overhead Tricep Extensions',
          cue: 'Deep stretch, finish strong',
          sets: 3,
          reps: '10–12',
          restLabel: 'Rest 60–90s',
          restSeconds: 90,
          accent: false
        }
      ]
    }
  ],
  restCue: {
    eyebrow: 'REST CUE',
    copy: 'Take around 2 minutes between sets on the big presses so you can actually push the weight.'
  }
};

/** Catalog keyed by ISO date so future days can be swapped in. */
export const workoutsByDate: Record<string, WorkoutCard> = {
  [pushDay20261226.date]: pushDay20261226
};

export const workoutCatalog: WorkoutCard[] = Object.values(workoutsByDate).sort((a, b) =>
  a.date.localeCompare(b.date)
);

/** Today's card, or the latest scheduled card if today has none yet. */
export function workoutForDate(isoDate: string): WorkoutCard {
  return workoutsByDate[isoDate] ?? workoutCatalog[workoutCatalog.length - 1];
}

export function allExercises(card: WorkoutCard): WorkoutExercise[] {
  return card.groups.flatMap((g) => g.exercises);
}

export function totalSets(card: WorkoutCard): number {
  return allExercises(card).reduce((sum, ex) => sum + ex.sets, 0);
}

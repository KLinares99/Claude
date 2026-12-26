import type { WorkoutCard, WorkoutExercise } from '../data/workouts';
import { allExercises } from '../data/workouts';

/** Completed-set flags for one calendar day: exerciseId -> boolean[sets]. */
export type DayProgress = Record<string, boolean[]>;

export function emptySets(count: number): boolean[] {
  return Array.from({ length: count }, () => false);
}

export function setsForExercise(progress: DayProgress, exercise: WorkoutExercise): boolean[] {
  const saved = progress[exercise.id];
  if (!saved || saved.length !== exercise.sets) return emptySets(exercise.sets);
  return saved;
}

export function completedSetCount(progress: DayProgress, card: WorkoutCard): number {
  return allExercises(card).reduce((sum, ex) => {
    return sum + setsForExercise(progress, ex).filter(Boolean).length;
  }, 0);
}

export function exerciseComplete(progress: DayProgress, exercise: WorkoutExercise): boolean {
  return setsForExercise(progress, exercise).every(Boolean);
}

export function workoutComplete(progress: DayProgress, card: WorkoutCard): boolean {
  return allExercises(card).every((ex) => exerciseComplete(progress, ex));
}

export function toggleSet(
  progress: DayProgress,
  exercise: WorkoutExercise,
  setIndex: number
): DayProgress {
  const next = setsForExercise(progress, exercise).slice();
  next[setIndex] = !next[setIndex];
  return { ...progress, [exercise.id]: next };
}

export function formatRestClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

/** Local calendar date (not UTC) so the card matches the gym day. */
export function localISODate(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

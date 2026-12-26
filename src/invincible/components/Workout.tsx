import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { workoutForDate, totalSets, type WorkoutCard, type WorkoutExercise } from '../data/workouts';
import { useForge, withSession } from '../lib/storage';
import {
  completedSetCount,
  exerciseComplete,
  formatRestClock,
  localISODate,
  setsForExercise,
  toggleSet,
  workoutComplete,
  type DayProgress
} from '../lib/workout';
import { beep, fanfare } from '../lib/audio';
import { useWakeLock } from '../lib/useWakeLock';
import { toast } from '../lib/toast';

interface RestState {
  exerciseId: string;
  exerciseName: string;
  total: number;
  remaining: number;
  running: boolean;
}

export default function Workout() {
  const { data, update } = useForge();
  const today = localISODate();
  const card = workoutForDate(today);
  const progress: DayProgress = data.workout.progress[card.date] ?? {};
  const doneSets = completedSetCount(progress, card);
  const plannedSets = totalSets(card);
  const complete = workoutComplete(progress, card);

  const [rest, setRest] = useState<RestState | null>(null);
  const loggedRef = useRef(false);
  const wake = useWakeLock();

  useEffect(() => {
    if (!rest?.running) return;
    const t = window.setInterval(() => {
      setRest((cur) => {
        if (!cur?.running) return cur;
        if (cur.remaining <= 1) {
          return { ...cur, remaining: 0, running: false };
        }
        return { ...cur, remaining: cur.remaining - 1 };
      });
    }, 1000);
    return () => clearInterval(t);
  }, [rest?.running]);

  useEffect(() => {
    if (!rest || rest.remaining > 0 || rest.running) return;
    fanfare();
    void wake.release();
    toast('Rest done — next set');
    const clear = window.setTimeout(() => setRest(null), 1600);
    return () => clearTimeout(clear);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rest?.remaining, rest?.running]);

  useEffect(() => {
    if (complete && !loggedRef.current) {
      loggedRef.current = true;
      update((d) => withSession(d, 'lift', card.date));
      toast('Push Day complete ✓');
    }
    if (!complete) loggedRef.current = false;
  }, [complete, card.date, update]);

  function persist(next: DayProgress) {
    update((d) => ({
      ...d,
      workout: {
        progress: { ...d.workout.progress, [card.date]: next }
      }
    }));
  }

  function startRest(exercise: WorkoutExercise) {
    beep(1200, 1, 0.0001);
    void wake.acquire();
    setRest({
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      total: exercise.restSeconds,
      remaining: exercise.restSeconds,
      running: true
    });
  }

  function onToggleSet(exercise: WorkoutExercise, setIndex: number) {
    const wasDone = setsForExercise(progress, exercise)[setIndex];
    const next = toggleSet(progress, exercise, setIndex);
    persist(next);
    if (!wasDone) startRest(exercise);
  }

  function resetDay() {
    if (!confirm('Clear today’s set checks?')) return;
    persist({});
    setRest(null);
    void wake.release();
    toast('Workout progress cleared');
  }

  const pct = plannedSets === 0 ? 0 : doneSets / plannedSets;

  return (
    <div className={`space-y-4 ${rest ? 'pb-40' : 'pb-8'}`}>
      <WorkoutHeader card={card} doneSets={doneSets} plannedSets={plannedSets} pct={pct} complete={complete} />

      {card.groups.map((group) => (
        <section key={group.name} className="space-y-2">
          <h2 className="px-1 text-[11px] font-bold uppercase tracking-[0.16em] text-forge-dim">
            {group.name}
          </h2>
          {group.exercises.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              sets={setsForExercise(progress, exercise)}
              complete={exerciseComplete(progress, exercise)}
              resting={rest?.exerciseId === exercise.id}
              onToggleSet={(i) => onToggleSet(exercise, i)}
              onStartRest={() => startRest(exercise)}
            />
          ))}
        </section>
      ))}

      <div className="rounded-2xl bg-[#070d10] border border-forge-border px-4 py-4">
        <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-forge-orange">
          {card.restCue.eyebrow}
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-100">{card.restCue.copy}</p>
      </div>

      {doneSets > 0 && (
        <button
          onClick={resetDay}
          className="w-full text-center text-xs text-forge-dim py-1"
        >
          Reset today’s checks
        </button>
      )}

      {rest && (
        <RestBar
          rest={rest}
          onToggle={() => {
            setRest((cur) => {
              if (!cur) return cur;
              if (cur.remaining === 0) return null;
              const running = !cur.running;
              if (running) void wake.acquire();
              else void wake.release();
              return { ...cur, running };
            });
          }}
          onReset={() =>
            setRest((cur) => (cur ? { ...cur, remaining: cur.total, running: true } : cur))
          }
          onSkip={() => {
            setRest(null);
            void wake.release();
          }}
        />
      )}
    </div>
  );
}

function WorkoutHeader({
  card,
  doneSets,
  plannedSets,
  pct,
  complete
}: {
  card: WorkoutCard;
  doneSets: number;
  plannedSets: number;
  pct: number;
  complete: boolean;
}) {
  const liveDate = useMemo(() => {
    const today = localISODate();
    if (card.date === today) return card.dateLabel;
    return card.dateLabel;
  }, [card.date, card.dateLabel]);

  return (
    <header className="px-0.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-forge-orange">
            {card.eyebrow}
          </div>
          <h1 className="mt-1 text-[28px] leading-none font-black tracking-tight text-white">
            {card.title}
          </h1>
        </div>
        <div className="pt-5 text-sm text-forge-dim nums shrink-0">{liveDate}</div>
      </div>
      <p className="mt-2 text-sm text-forge-dim">{card.subtitle}</p>
      <div className="mt-3 h-px bg-forge-border" />
      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="text-xs text-forge-dim">
          {complete ? 'All sets logged' : 'Tap a set when you finish it'}
        </div>
        <div className="stat-num text-sm text-white">
          {doneSets}
          <span className="text-forge-dim font-semibold">/{plannedSets}</span>
        </div>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-forge-panel overflow-hidden">
        <div
          className={`h-full rounded-full ${complete ? 'bg-forge-green' : 'bg-forge-orange'}`}
          style={{ width: `${Math.min(1, pct) * 100}%` }}
        />
      </div>
    </header>
  );
}

function ExerciseCard({
  exercise,
  sets,
  complete,
  resting,
  onToggleSet,
  onStartRest
}: {
  exercise: WorkoutExercise;
  sets: boolean[];
  complete: boolean;
  resting: boolean;
  onToggleSet: (index: number) => void;
  onStartRest: () => void;
}) {
  const done = sets.filter(Boolean).length;

  return (
    <article
      className={`rounded-2xl border bg-forge-panel px-3.5 py-3 ${
        exercise.accent ? 'border-forge-orange/40' : 'border-forge-border'
      } ${complete ? 'opacity-80' : ''}`}
      style={exercise.accent ? { borderLeftWidth: 3, borderLeftColor: '#e8a14b' } : undefined}
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
            complete
              ? 'bg-forge-green/20 text-forge-green'
              : exercise.accent
                ? 'bg-forge-orange/20 text-forge-orange'
                : 'bg-forge-panel2 text-forge-dim'
          }`}
        >
          {complete ? <Check size={14} strokeWidth={3} /> : exercise.number}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-bold text-white leading-tight">{exercise.name}</div>
              <div className="text-xs text-forge-dim mt-0.5">{exercise.cue}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="stat-num text-sm text-white">
                {exercise.sets} × {exercise.reps}
              </div>
              <button
                type="button"
                onClick={onStartRest}
                className={`mt-0.5 text-[11px] ${resting ? 'text-forge-orange font-semibold' : 'text-forge-dim'}`}
              >
                {exercise.restLabel}
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-1.5">
            {sets.map((checked, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onToggleSet(i)}
                aria-pressed={checked}
                aria-label={`${exercise.name} set ${i + 1}${checked ? ', done' : ''}`}
                className={`h-8 min-w-8 px-2 rounded-lg text-xs font-bold nums transition-colors ${
                  checked
                    ? 'bg-forge-teal text-[#06222a]'
                    : 'bg-forge-bg border border-forge-border text-forge-dim'
                }`}
              >
                {checked ? <Check size={14} className="mx-auto" strokeWidth={3} /> : i + 1}
              </button>
            ))}
            <span className="ml-auto text-[11px] text-forge-dim nums">
              {done}/{exercise.sets}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

function RestBar({
  rest,
  onToggle,
  onReset,
  onSkip
}: {
  rest: RestState;
  onToggle: () => void;
  onReset: () => void;
  onSkip: () => void;
}) {
  const pct = rest.total === 0 ? 0 : 1 - rest.remaining / rest.total;
  const done = rest.remaining === 0;

  return (
    <div
      className="fixed inset-x-0 z-30 px-4"
      style={{ bottom: 'calc(64px + env(safe-area-inset-bottom))' }}
    >
      <div className="max-w-[480px] mx-auto rounded-2xl border border-forge-orange/40 bg-forge-panel2 shadow-lg overflow-hidden">
        <div className="h-1 bg-forge-bg">
          <div className="h-full bg-forge-orange" style={{ width: `${Math.min(1, pct) * 100}%` }} />
        </div>
        <div className="flex items-center gap-3 px-3 py-2.5">
          <Timer size={18} className="text-forge-orange shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-forge-orange">
              {done ? 'Rest complete' : 'Rest'}
            </div>
            <div className="text-xs text-forge-dim truncate">{rest.exerciseName}</div>
          </div>
          <div className="stat-num text-2xl text-white">{formatRestClock(rest.remaining)}</div>
          <button className="btn-ghost w-9 h-9 !p-0 rounded-full" onClick={onReset} aria-label="Restart rest">
            <RotateCcw size={16} />
          </button>
          <button
            className="btn-primary w-9 h-9 !p-0 rounded-full"
            onClick={onToggle}
            aria-label={rest.running ? 'Pause rest' : 'Resume rest'}
          >
            {rest.running ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button className="text-[11px] font-semibold text-forge-dim px-1" onClick={onSkip}>
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}

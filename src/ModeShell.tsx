import { useEffect, useRef, useState } from 'react';
import RunnerApp from './App';
import InvincibleApp from './invincible/App';
import {
  applyModeChrome,
  loadAppMode,
  saveAppMode,
  type AppMode
} from './lib/appMode';

/**
 * Hosts Runner and INVINCIBLE in one SPA. Only one is visible; both keep
 * their own CSS scope, React state, and localStorage keys.
 */
export default function ModeShell() {
  const [mode, setMode] = useState<AppMode>(() => {
    const initial = loadAppMode();
    applyModeChrome(initial);
    return initial;
  });
  const [workoutMounted, setWorkoutMounted] = useState(mode === 'workout');
  const runnerScroll = useRef(0);
  const workoutScroll = useRef(0);

  useEffect(() => {
    applyModeChrome(mode);
    saveAppMode(mode);
  }, [mode]);

  function switchMode(next: AppMode) {
    if (next === mode) return;
    if (mode === 'runner') runnerScroll.current = window.scrollY;
    else workoutScroll.current = window.scrollY;
    if (next === 'workout') setWorkoutMounted(true);
    setMode(next);
    requestAnimationFrame(() => {
      window.scrollTo(0, next === 'runner' ? runnerScroll.current : workoutScroll.current);
    });
  }

  return (
    <>
      <div className={mode === 'runner' ? '' : 'hidden'} aria-hidden={mode !== 'runner'}>
        <RunnerApp onOpenWorkout={() => switchMode('workout')} />
      </div>
      {workoutMounted && (
        <div className={mode === 'workout' ? '' : 'hidden'} aria-hidden={mode !== 'workout'}>
          <InvincibleApp onSwitchToRunner={() => switchMode('runner')} />
        </div>
      )}
    </>
  );
}

/** Persist which app is showing, plus the last INVINCIBLE tab. */

export type AppMode = 'runner' | 'workout';

export const INVINCIBLE_TABS = [
  'dashboard',
  'run',
  'cal',
  'workout',
  'knowledge',
  'schedule'
] as const;

export type InvincibleTab = (typeof INVINCIBLE_TABS)[number];

const MODE_KEY = 'runner:appMode';
const TAB_KEY = 'runner:invincibleTab';

export function loadAppMode(): AppMode {
  try {
    return localStorage.getItem(MODE_KEY) === 'workout' ? 'workout' : 'runner';
  } catch {
    return 'runner';
  }
}

export function saveAppMode(mode: AppMode) {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    /* ignore */
  }
}

export function loadInvincibleTab(): InvincibleTab {
  try {
    const raw = localStorage.getItem(TAB_KEY);
    if (raw && (INVINCIBLE_TABS as readonly string[]).includes(raw)) {
      return raw as InvincibleTab;
    }
  } catch {
    /* ignore */
  }
  return 'workout';
}

export function saveInvincibleTab(tab: InvincibleTab) {
  try {
    localStorage.setItem(TAB_KEY, tab);
  } catch {
    /* ignore */
  }
}

/** Paint html/body for the active app so overscroll never flashes the other theme. */
export function applyModeChrome(mode: AppMode) {
  const root = document.documentElement;
  root.classList.toggle('mode-workout', mode === 'workout');
  root.classList.toggle('mode-runner', mode === 'runner');
  const theme = document.querySelector('meta[name="theme-color"]');
  if (theme) theme.setAttribute('content', mode === 'workout' ? '#0b1418' : '#EEF0F4');
}

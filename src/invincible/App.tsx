import { useEffect, useState } from 'react';
import { Database, Footprints } from 'lucide-react';
import Nav, { type Tab } from './components/Nav';
import Dashboard from './components/Dashboard';
import RunHub from './components/run/RunHub';
import CalisthenicsHub from './components/cal/CalisthenicsHub';
import Knowledge from './components/Knowledge';
import Schedule from './components/Schedule';
import Workout from './components/Workout';
import DataPanel from './components/DataPanel';
import Toast from './components/ui/Toast';
import { loadInvincibleTab, saveInvincibleTab } from '../lib/appMode';
import './index.css';

const titles: Record<Tab, string> = {
  dashboard: 'INVINCIBLE',
  run: 'Run',
  cal: 'Calisthenics',
  workout: 'Workout',
  knowledge: 'Knowledge',
  schedule: 'Schedule'
};

export default function App({ onSwitchToRunner }: { onSwitchToRunner: () => void }) {
  const [tab, setTab] = useState<Tab>(() => loadInvincibleTab());
  const [showData, setShowData] = useState(false);

  useEffect(() => {
    saveInvincibleTab(tab);
  }, [tab]);

  return (
    <div className="invincible-root min-h-screen bg-forge-bg">
      <header
        className="sticky top-0 z-30 border-b border-forge-border bg-forge-bg/90 backdrop-blur"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="max-w-[480px] mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-6 h-6 rounded-md flex items-center justify-center font-black text-sm leading-none shrink-0"
              style={{ background: '#1f4ea1', color: '#ffd21e' }}
            >
              I
            </span>
            <h1 className="font-black tracking-tight text-lg text-white truncate">{titles[tab]}</h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowData(true)}
              className="flex items-center gap-1.5 text-forge-dim hover:text-forge-teal"
              aria-label="Data and backup"
            >
              <Database size={18} />
              <span className="text-[11px] font-semibold">Data</span>
            </button>
            <button
              type="button"
              onClick={onSwitchToRunner}
              aria-label="Switch to Runner mode"
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-full border border-forge-border bg-forge-panel2 text-forge-teal text-[12px] font-semibold"
            >
              <Footprints size={14} strokeWidth={2.2} />
              Runner
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[480px] mx-auto px-4 pt-4 pb-28">
        {tab === 'dashboard' && <Dashboard onNavigate={setTab} />}
        {tab === 'run' && <RunHub />}
        {tab === 'cal' && <CalisthenicsHub />}
        {tab === 'workout' && <Workout />}
        {tab === 'knowledge' && <Knowledge />}
        {tab === 'schedule' && <Schedule />}
      </main>

      <Nav active={tab} onChange={setTab} />
      {showData && <DataPanel onClose={() => setShowData(false)} />}
      <Toast />
    </div>
  );
}

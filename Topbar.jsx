import React from 'react';
import { useLocation } from 'react-router-dom';
import { Sun, Moon, Layers } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const TITLES = {
  '/': 'Dashboard',
  '/processes': 'Process Management',
  '/simulator': 'Scheduling Simulator',
  '/live-scheduling': 'Live Scheduling · 2D Animation',
  '/results': 'Results Analysis',
  '/compare': 'Algorithm Comparison',
  '/history': 'Simulation History',
  '/settings': 'Settings',
};

export default function Topbar() {
  const { pathname } = useLocation();
  const { processes, resolvedTheme, toggleTheme } = useApp();
  return (
    <header className="topbar no-print">
      <h1>{TITLES[pathname] || 'CPU Scheduling Simulator'}</h1>
      <div className="topbar-right">
        <span className="chip" data-tip="Processes currently defined">
          <Layers size={14} /> {processes.length} process{processes.length === 1 ? '' : 'es'}
        </span>
        <button className="icon-btn theme-btn" onClick={toggleTheme} data-tip={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} aria-label="Toggle theme">
          {resolvedTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}

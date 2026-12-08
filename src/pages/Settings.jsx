import React, { useState } from 'react';
import { Sun, Moon, Monitor, Eraser, RotateCcw } from 'lucide-react';
import { useApp, DEFAULT_SETTINGS } from '../context/AppContext.jsx';
import { ALGORITHMS } from '../algorithms/index.js';
import { validateQuantum } from '../utils/validation.js';
import PageHeader from '../components/PageHeader.jsx';

const THEMES = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
];
const ACCENTS = [
  { id: 'blue', color: '#4f8cff' },
  { id: 'violet', color: '#8b5cf6' },
  { id: 'green', color: '#22c55e' },
  { id: 'orange', color: '#f97316' },
];

export default function Settings() {
  const { settings, updateSettings, resetSettings, history, clearHistory, confirm, notify } = useApp();
  const [quantum, setQuantum] = useState(String(settings.defaultQuantum));
  const quantumError = validateQuantum(quantum);

  const onQuantum = (e) => {
    setQuantum(e.target.value);
    if (!validateQuantum(e.target.value)) updateSettings({ defaultQuantum: Number(e.target.value) });
  };

  const onClearHistory = async () => {
    const ok = await confirm({ title: 'Clear simulation history', message: `Delete all ${history.length} saved simulations?`, confirmLabel: 'Clear history', danger: true });
    if (ok) {
      clearHistory();
      notify('success', 'Simulation history cleared.');
    }
  };

  const onReset = async () => {
    const ok = await confirm({ title: 'Reset settings', message: 'Restore theme, accent colour and defaults to their original values? Your processes and history are kept.', confirmLabel: 'Reset' });
    if (ok) {
      resetSettings();
      setQuantum(String(DEFAULT_SETTINGS.defaultQuantum));
      notify('success', 'Settings restored to defaults.');
    }
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Preferences are saved on this computer and restored when the app restarts." />

      <div className="card">
        <h3 className="card-title">Appearance</h3>
        <div className="field">
          <label>Theme</label>
          <div className="segmented">
            {THEMES.map(({ id, label, icon: Icon }) => (
              <button key={id} className={settings.theme === id ? 'active' : ''} onClick={() => updateSettings({ theme: id })}><Icon size={15} /> {label}</button>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Accent colour</label>
          <div className="swatches">
            {ACCENTS.map((a) => (
              <button key={a.id} className={`swatch${settings.accent === a.id ? ' active' : ''}`} style={{ background: a.color }} onClick={() => updateSettings({ accent: a.id })} aria-label={a.id} data-tip={a.id} />
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Simulation defaults</h3>
        <div className="field-row">
          <div className="field">
            <label htmlFor="da">Default scheduling algorithm</label>
            <select id="da" value={settings.defaultAlgorithm} onChange={(e) => updateSettings({ defaultAlgorithm: e.target.value })}>
              {ALGORITHMS.map((a) => <option key={a.id} value={a.id}>{a.fullName}</option>)}
            </select>
          </div>
          <div className={`field${quantumError ? ' has-error' : ''}`}>
            <label htmlFor="dq">Default Round Robin time quantum</label>
            <input id="dq" inputMode="numeric" value={quantum} onChange={onQuantum} />
            {quantumError ? <span className="field-error">{quantumError}</span> : <span className="field-hint">Integer ≥ 1</span>}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Data</h3>
        <div className="settings-actions">
          <button className="btn btn-ghost btn-danger-text" onClick={onClearHistory} disabled={!history.length}><Eraser size={16} /> Clear simulation history</button>
          <button className="btn btn-ghost" onClick={onReset}><RotateCcw size={16} /> Reset application settings</button>
        </div>
      </div>
    </>
  );
}

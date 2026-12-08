// Global application state: processes, settings, history, current result,
// notifications and confirmation dialogs. Everything important is saved to
// localStorage so it survives navigation and application restarts.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { load, save, remove } from '../utils/storage.js';
import { uid } from '../utils/format.js';
import { SAMPLE_PROCESSES } from '../utils/samples.js';
import { getAlgorithm, runAlgorithm } from '../algorithms/index.js';
import { validateSimulation } from '../utils/validation.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Toasts from '../components/Toasts.jsx';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export const DEFAULT_SETTINGS = { theme: 'dark', accent: 'blue', defaultAlgorithm: 'fcfs', defaultQuantum: 2 };
const MAX_HISTORY = 100;

export function AppProvider({ children }) {
  const [processes, setProcesses] = useState(() => load('processes', []));
  const [excluded, setExcluded] = useState(() => load('excluded', []));
  const [settings, setSettings] = useState(() => ({ ...DEFAULT_SETTINGS, ...load('settings', {}) }));
  const [history, setHistory] = useState(() => load('history', []));
  const [currentResult, setCurrentResult] = useState(() => load('currentResult', null));
  const [simConfig, setSimConfig] = useState(() => {
    const s = { ...DEFAULT_SETTINGS, ...load('settings', {}) };
    return { algorithmId: s.defaultAlgorithm, quantum: String(s.defaultQuantum) };
  });
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  // ---- persistence ----
  useEffect(() => save('processes', processes), [processes]);
  useEffect(() => save('excluded', excluded), [excluded]);
  useEffect(() => save('settings', settings), [settings]);
  useEffect(() => save('history', history), [history]);
  useEffect(() => (currentResult ? save('currentResult', currentResult) : remove('currentResult')), [currentResult]);

  // ---- theme ----
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  const resolvedTheme = settings.theme === 'system' ? (systemDark ? 'dark' : 'light') : settings.theme;
  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.dataset.accent = settings.accent;
  }, [resolvedTheme, settings.accent]);

  // ---- notifications & confirmation ----
  const notify = useCallback((type, message) => {
    const id = uid();
    setToasts((t) => [...t, { id, type, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  /** Ask the user to confirm. Returns a Promise<boolean>. */
  const confirm = useCallback(
    (options) => new Promise((resolve) => setConfirmState({ ...options, resolve })),
    []
  );
  const closeConfirm = (answer) => {
    confirmState?.resolve(answer);
    setConfirmState(null);
  };

  // ---- processes ----
  const addProcess = (p) => setProcesses((list) => [...list, p]);
  const updateProcess = (oldId, p) => {
    setProcesses((list) => list.map((x) => (x.id === oldId ? p : x)));
    if (oldId !== p.id) setExcluded((ex) => ex.map((id) => (id === oldId ? p.id : id)));
  };
  const deleteProcess = (id) => {
    setProcesses((list) => list.filter((x) => x.id !== id));
    setExcluded((ex) => ex.filter((x) => x !== id));
  };
  const clearProcesses = () => {
    setProcesses([]);
    setExcluded([]);
  };
  const loadSample = () => {
    setProcesses(SAMPLE_PROCESSES.map((p) => ({ ...p })));
    setExcluded([]);
  };
  const toggleExcluded = (id) =>
    setExcluded((ex) => (ex.includes(id) ? ex.filter((x) => x !== id) : [...ex, id]));
  const includeAll = () => setExcluded([]);
  const excludeAll = () => setExcluded(processes.map((p) => p.id));

  /** The processes that will actually be simulated. */
  const included = useMemo(() => processes.filter((p) => !excluded.includes(p.id)), [processes, excluded]);

  // ---- simulation ----
  const runSimulation = () => {
    const algorithm = getAlgorithm(simConfig.algorithmId);
    const problem = validateSimulation(included, algorithm, simConfig.quantum);
    if (problem) {
      notify('error', problem);
      return { ok: false, error: problem };
    }
    try {
      const result = runAlgorithm(algorithm.id, included, { timeQuantum: Number(simConfig.quantum) });
      setCurrentResult(result);
      const entry = {
        id: uid(),
        date: new Date().toISOString(),
        algorithmId: result.algorithmId,
        algorithmName: result.algorithmName,
        processCount: included.length,
        avgWaiting: result.averages.waiting,
        avgTurnaround: result.averages.turnaround,
        utilization: result.utilization,
        result,
      };
      setHistory((h) => [entry, ...h].slice(0, MAX_HISTORY));
      notify('success', `${result.algorithmName} simulation completed.`);
      return { ok: true, result };
    } catch (err) {
      notify('error', err.message);
      return { ok: false, error: err.message };
    }
  };

  const resetSimulation = () => {
    setCurrentResult(null);
    setExcluded([]);
    setSimConfig({ algorithmId: settings.defaultAlgorithm, quantum: String(settings.defaultQuantum) });
  };

  // ---- history ----
  const openHistoryResult = (entry) => setCurrentResult(entry.result);
  const deleteHistory = (id) => setHistory((h) => h.filter((e) => e.id !== id));
  const clearHistory = () => setHistory([]);

  // ---- settings ----
  const updateSettings = (patch) => {
    setSettings((s) => ({ ...s, ...patch }));
    if (patch.defaultAlgorithm) setSimConfig((c) => ({ ...c, algorithmId: patch.defaultAlgorithm }));
    if (patch.defaultQuantum) setSimConfig((c) => ({ ...c, quantum: String(patch.defaultQuantum) }));
  };
  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    setSimConfig({ algorithmId: DEFAULT_SETTINGS.defaultAlgorithm, quantum: String(DEFAULT_SETTINGS.defaultQuantum) });
  };
  const toggleTheme = () => updateSettings({ theme: resolvedTheme === 'dark' ? 'light' : 'dark' });

  const value = {
    processes, included, excluded, settings, history, currentResult, simConfig, resolvedTheme,
    setSimConfig, addProcess, updateProcess, deleteProcess, clearProcesses, loadSample,
    toggleExcluded, includeAll, excludeAll, runSimulation, resetSimulation,
    openHistoryResult, deleteHistory, clearHistory, updateSettings, resetSettings, toggleTheme,
    notify, confirm,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
      <Toasts toasts={toasts} onDismiss={dismissToast} />
      <ConfirmDialog state={confirmState} onClose={closeConfirm} />
    </AppContext.Provider>
  );
}

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, RotateCcw, ListChecks, BarChart3, Info } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { ALGORITHMS, getAlgorithm, hasModeChoice, switchMode } from '../algorithms/index.js';
import { validateQuantum } from '../utils/validation.js';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import GanttChart from '../components/GanttChart.jsx';
import ResultSummary from '../components/ResultSummary.jsx';

export default function Simulator() {
  const navigate = useNavigate();
  const {
    processes, included, excluded, simConfig, setSimConfig, currentResult,
    toggleExcluded, includeAll, excludeAll, runSimulation, resetSimulation, notify, confirm,
  } = useApp();

  const algo = getAlgorithm(simConfig.algorithmId);
  const quantumError = algo.usesQuantum ? validateQuantum(simConfig.quantum) : null;

  const setAlgorithm = (id) => setSimConfig((c) => ({ ...c, algorithmId: id }));
  const setMode = (preemptive) => setAlgorithm(switchMode(algo.id, preemptive));

  const onRun = () => runSimulation();

  const onReset = async () => {
    if (currentResult) {
      const ok = await confirm({ title: 'Reset simulation', message: 'Clear the current simulation output and restore the default settings?', confirmLabel: 'Reset' });
      if (!ok) return;
    }
    resetSimulation();
    notify('info', 'Simulation reset.');
  };

  const processIds = [...processes.map((p) => p.id)].sort();

  return (
    <>
      <PageHeader
        title="Scheduling Simulator"
        subtitle="Choose an algorithm, pick the processes and run the simulation."
        actions={
          <>
            <button className="btn btn-ghost" onClick={onReset}><RotateCcw size={16} /> Reset simulation</button>
            <button className="btn btn-primary" onClick={onRun}><Play size={16} /> Start simulation</button>
          </>
        }
      />

      <div className="two-col">
        <div className="card">
          <h3 className="card-title">Algorithm</h3>

          <div className="field">
            <label htmlFor="algo">Scheduling algorithm</label>
            <select id="algo" value={algo.id} onChange={(e) => setAlgorithm(e.target.value)}>
              {ALGORITHMS.map((a) => <option key={a.id} value={a.id}>{a.fullName}</option>)}
            </select>
          </div>

          {hasModeChoice(algo.id) ? (
            <div className="field">
              <label>Mode</label>
              <div className="segmented">
                <button className={!algo.preemptive ? 'active' : ''} onClick={() => setMode(false)}>Non-preemptive</button>
                <button className={algo.preemptive ? 'active' : ''} onClick={() => setMode(true)}>Preemptive</button>
              </div>
            </div>
          ) : (
            <div className="field">
              <label>Mode</label>
              <span className="chip">{algo.preemptive ? 'Preemptive (time-sliced)' : 'Non-preemptive (fixed)'}</span>
            </div>
          )}

          {algo.usesQuantum && (
            <div className={`field${quantumError ? ' has-error' : ''}`}>
              <label htmlFor="quantum">Time quantum</label>
              <input id="quantum" inputMode="numeric" value={simConfig.quantum} onChange={(e) => setSimConfig((c) => ({ ...c, quantum: e.target.value }))} />
              {quantumError ? <span className="field-error">{quantumError}</span> : <span className="field-hint">Maximum CPU time a process gets per turn (integer ≥ 1).</span>}
            </div>
          )}

          {algo.id.startsWith('priority') && (
            <div className="note"><Info size={16} /> Lower priority number = higher priority. Equal priorities are served by arrival time, then entry order.</div>
          )}

          <p className="algo-desc">{algo.description}</p>
        </div>

        <div className="card">
          <div className="card-title-row">
            <h3 className="card-title">Processes <span className="muted">({included.length} of {processes.length} selected)</span></h3>
            {processes.length > 0 && (
              <div className="inline-actions">
                <button className="link-btn" onClick={includeAll}>All</button>
                <button className="link-btn" onClick={excludeAll}>None</button>
              </div>
            )}
          </div>

          {processes.length === 0 ? (
            <EmptyState icon={ListChecks} title="No processes available" text="Add processes in Process Management before running a simulation.">
              <button className="btn btn-primary" onClick={() => navigate('/processes')}>Go to Process Management</button>
            </EmptyState>
          ) : (
            <div className="table-wrap short">
              <table className="table compact">
                <thead><tr><th></th><th>Process</th><th>Arrival</th><th>Burst</th><th>Priority</th></tr></thead>
                <tbody>
                  {processes.map((p) => (
                    <tr key={p.id} className={excluded.includes(p.id) ? 'row-off' : ''}>
                      <td><input type="checkbox" checked={!excluded.includes(p.id)} onChange={() => toggleExcluded(p.id)} aria-label={`Include ${p.id}`} /></td>
                      <td><strong>{p.id}</strong></td><td>{p.arrival}</td><td>{p.burst}</td><td>{p.priority}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {currentResult && (
        <div className="card">
          <div className="card-title-row">
            <h3 className="card-title">
              Output: {currentResult.algorithmName}
              {currentResult.options?.timeQuantum ? <span className="muted"> (quantum {currentResult.options.timeQuantum})</span> : null}
            </h3>
            <button className="btn btn-ghost" onClick={() => navigate('/results')}><BarChart3 size={16} /> Full results</button>
          </div>
          <ResultSummary result={currentResult} />
          <h4 className="section-label">Gantt chart</h4>
          <GanttChart timeline={currentResult.timeline} processIds={currentResult.processes.map((p) => p.id).sort()} totalTime={currentResult.totalTime} />
        </div>
      )}
    </>
  );
}

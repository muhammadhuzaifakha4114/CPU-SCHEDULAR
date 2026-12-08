import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Trash2, History as HistoryIcon, Eraser } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { fmt, fmtDateTime, fmtPercent } from '../utils/format.js';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function History() {
  const navigate = useNavigate();
  const { history, openHistoryResult, deleteHistory, clearHistory, confirm, notify } = useApp();

  const open = (entry) => {
    openHistoryResult(entry);
    navigate('/results');
  };

  const remove = async (entry) => {
    const ok = await confirm({ title: 'Delete record', message: `Delete the ${entry.algorithmName} simulation from ${fmtDateTime(entry.date)}?`, confirmLabel: 'Delete', danger: true });
    if (ok) {
      deleteHistory(entry.id);
      notify('success', 'History record deleted.');
    }
  };

  const clearAll = async () => {
    const ok = await confirm({ title: 'Clear history', message: `Delete all ${history.length} saved simulations?`, confirmLabel: 'Clear all', danger: true });
    if (ok) {
      clearHistory();
      notify('success', 'Simulation history cleared.');
    }
  };

  return (
    <>
      <PageHeader
        title="Simulation History"
        subtitle="Every simulation you run is saved on this computer."
        actions={<button className="btn btn-ghost btn-danger-text" onClick={clearAll} disabled={!history.length}><Eraser size={16} /> Clear all history</button>}
      />
      <div className="card">
        {history.length === 0 ? (
          <EmptyState icon={HistoryIcon} title="No simulations yet" text="Results appear here after you run a simulation.">
            <button className="btn btn-primary" onClick={() => navigate('/simulator')}>Go to Simulator</button>
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Date &amp; time</th><th>Algorithm</th><th>Processes</th><th>Avg WT</th><th>Avg TAT</th><th>CPU util.</th><th className="col-actions">Actions</th></tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td>{fmtDateTime(h.date)}</td>
                    <td><strong>{h.algorithmName}</strong>{h.result.options?.timeQuantum ? <span className="muted"> (q={h.result.options.timeQuantum})</span> : null}</td>
                    <td>{h.processCount}</td>
                    <td>{fmt(h.avgWaiting)}</td>
                    <td>{fmt(h.avgTurnaround)}</td>
                    <td>{fmtPercent(h.utilization)}</td>
                    <td className="col-actions">
                      <button className="icon-btn" onClick={() => open(h)} data-tip="Open results" aria-label="Open results"><Eye size={16} /></button>
                      <button className="icon-btn danger" onClick={() => remove(h)} data-tip="Delete record" aria-label="Delete record"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

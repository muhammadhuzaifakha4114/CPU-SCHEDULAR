import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Scale, Info, ListChecks } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { ALGORITHMS, runAlgorithm } from '../algorithms/index.js';
import { validateQuantum } from '../utils/validation.js';
import { fmt, fmtPercent } from '../utils/format.js';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';

const COLORS = ['#4f8cff', '#f59e0b', '#22c55e', '#a855f7', '#ef4444', '#06b6d4'];

// "better" says whether a smaller or a bigger value wins for that metric.
const METRICS = [
  { key: 'waiting', label: 'Average Waiting Time', better: 'min', format: fmt },
  { key: 'turnaround', label: 'Average Turnaround Time', better: 'min', format: fmt },
  { key: 'response', label: 'Average Response Time', better: 'min', format: fmt },
  { key: 'utilization', label: 'CPU Utilization (%)', better: 'max', format: fmtPercent },
];

const valueOf = (res, key) => (key === 'utilization' ? res.utilization : res.averages[key]);

/** Names of the algorithms that share the best value (ties are all highlighted). */
function bestOf(rows, metric) {
  const values = rows.map((r) => r.values[metric.key]);
  const best = metric.better === 'min' ? Math.min(...values) : Math.max(...values);
  const winners = rows.filter((r) => Math.abs(r.values[metric.key] - best) < 1e-9);
  return { best, winners: winners.map((w) => w.name), allEqual: winners.length === rows.length };
}

export default function Compare() {
  const { included, settings } = useApp();
  const [selected, setSelected] = useState(ALGORITHMS.map((a) => a.id));
  const [quantum, setQuantum] = useState(String(settings.defaultQuantum));

  const needsQuantum = selected.includes('rr');
  const quantumError = needsQuantum ? validateQuantum(quantum) : null;

  // Every row is produced by really running the algorithm on the same data set.
  const rows = useMemo(() => {
    if (!included.length || quantumError) return [];
    return ALGORITHMS.filter((a) => selected.includes(a.id)).map((a, i) => {
      const res = runAlgorithm(a.id, included, { timeQuantum: Number(quantum) });
      return {
        id: a.id,
        name: a.id === 'rr' ? `Round Robin (q=${quantum})` : a.name,
        color: COLORS[ALGORITHMS.indexOf(a) % COLORS.length],
        values: { waiting: valueOf(res, 'waiting'), turnaround: valueOf(res, 'turnaround'), response: valueOf(res, 'response'), utilization: res.utilization },
      };
    });
  }, [included, selected, quantum, quantumError]);

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const bests = rows.length >= 2 ? Object.fromEntries(METRICS.map((m) => [m.key, bestOf(rows, m)])) : {};

  return (
    <>
      <PageHeader title="Algorithm Comparison" subtitle="Run several algorithms on the same processes and compare the results." />

      <div className="card">
        <h3 className="card-title">Algorithms to compare</h3>
        <div className="check-grid">
          {ALGORITHMS.map((a) => (
            <label key={a.id} className="check">
              <input type="checkbox" checked={selected.includes(a.id)} onChange={() => toggle(a.id)} /> {a.fullName}
            </label>
          ))}
        </div>
        {needsQuantum && (
          <div className={`field inline-field${quantumError ? ' has-error' : ''}`}>
            <label htmlFor="cq">Round Robin time quantum</label>
            <input id="cq" inputMode="numeric" value={quantum} onChange={(e) => setQuantum(e.target.value)} />
            {quantumError && <span className="field-error">{quantumError}</span>}
          </div>
        )}
        <p className="muted small">Using the {included.length} process{included.length === 1 ? '' : 'es'} selected in the Simulator (all processes by default).</p>
      </div>

      {included.length === 0 ? (
        <div className="card">
          <EmptyState icon={ListChecks} title="No processes to compare" text="Add processes first, then come back to compare the algorithms.">
            <Link className="btn btn-primary" to="/processes">Go to Process Management</Link>
          </EmptyState>
        </div>
      ) : rows.length === 0 ? (
        <div className="card"><EmptyState icon={Scale} title="Nothing to compare" text={quantumError || 'Select at least one algorithm.'} /></div>
      ) : (
        <>
          <div className="card">
            <h3 className="card-title">Comparison table</h3>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Algorithm</th>{METRICS.map((m) => <th key={m.key}>{m.label}</th>)}</tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.name}</strong></td>
                      {METRICS.map((m) => {
                        const b = bests[m.key];
                        const isBest = b && !b.allEqual && b.winners.includes(r.name);
                        return <td key={m.key} className={isBest ? 'best-cell' : ''}>{m.format(r.values[m.key])}{isBest ? ' ★' : ''}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="note"><Info size={16} /> ★ marks the best value for this particular data set. No algorithm is best in every situation – the winner depends on arrival times, burst times, priorities and the quantum.{rows.length >= 2 && METRICS.some((m) => bests[m.key]?.allEqual) ? ' A metric without a star is equal for all selected algorithms.' : ''}</div>
          </div>

          <div className="chart-grid">
            {METRICS.map((m) => (
              <div className="card" key={m.key}>
                <h3 className="card-title">{m.label}</h3>
                <div className="chart-box">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={rows.map((r) => ({ name: r.name, value: Number(r.values[m.key].toFixed(2)), color: r.color }))} margin={{ top: 8, right: 8, left: -12, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} interval={0} />
                      <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }} cursor={{ fill: 'var(--hover)' }} />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {rows.map((r) => <Cell key={r.id} fill={r.color} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                {bests[m.key] && (
                  <p className="muted small">
                    {bests[m.key].allEqual ? 'All selected algorithms are equal.' : `Best here: ${bests[m.key].winners.join(', ')} (${m.format(bests[m.key].best)})`}
                  </p>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}

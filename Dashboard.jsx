import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Layers, ListChecks, Hourglass, Clock, Gauge, Activity, Plus, Play, Scale, BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { ALGORITHMS } from '../algorithms/index.js';
import { fmt, fmtDateTime, fmtPercent } from '../utils/format.js';
import StatCard from '../components/StatCard.jsx';
import EmptyState from '../components/EmptyState.jsx';

const INFO = [
  ['Why scheduling?', 'The CPU can run only one process at a time. The scheduler decides which ready process gets it next, to keep the CPU busy and users happy.'],
  ['Key metrics', 'Waiting time (time spent in the ready queue), turnaround time (arrival to completion) and response time (arrival to first CPU use).'],
  ['No universal winner', 'SJF/SRTF give the lowest average waiting time, Round Robin gives good response times, Priority serves important work first. The best choice depends on the workload.'],
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { processes, history } = useApp();
  const last = history[0];

  // Average WT / TAT per algorithm, computed from the saved simulation history.
  const chartData = useMemo(() => {
    const groups = {};
    history.forEach((h) => {
      (groups[h.algorithmName] ||= []).push(h);
    });
    return Object.entries(groups).map(([name, list]) => ({
      name,
      'Avg waiting': Number((list.reduce((s, h) => s + h.avgWaiting, 0) / list.length).toFixed(2)),
      'Avg turnaround': Number((list.reduce((s, h) => s + h.avgTurnaround, 0) / list.length).toFixed(2)),
    }));
  }, [history]);

  return (
    <>
      <div className="welcome card">
        <div>
          <h2>Welcome to the CPU Scheduling Simulator</h2>
          <p>Create processes, run FCFS, SJF, SRTF, Priority and Round Robin, and study the Gantt charts and performance metrics.</p>
        </div>
        <div className="welcome-actions">
          <button className="btn btn-primary" onClick={() => navigate('/processes')}><Plus size={16} /> Add processes</button>
          <button className="btn btn-ghost" onClick={() => navigate('/simulator')}><Play size={16} /> Run simulation</button>
          <button className="btn btn-ghost" onClick={() => navigate('/compare')}><Scale size={16} /> Compare algorithms</button>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard icon={Layers} label="Total Processes" value={processes.length} tone="blue" />
        <StatCard icon={ListChecks} label="Scheduling Algorithms" value={ALGORITHMS.length} hint="incl. preemptive & non-preemptive" tone="purple" />
        <StatCard icon={Hourglass} label="Avg Waiting Time" value={last ? fmt(last.avgWaiting) : '—'} hint={last ? `last run: ${last.algorithmName}` : 'no simulation yet'} tone="orange" />
        <StatCard icon={Clock} label="Avg Turnaround Time" value={last ? fmt(last.avgTurnaround) : '—'} hint={last ? `last run: ${last.algorithmName}` : 'no simulation yet'} tone="blue" />
        <StatCard icon={Gauge} label="CPU Utilization" value={last ? fmtPercent(last.utilization) : '—'} tone="green" />
        <StatCard icon={Activity} label="Last Simulation" value={last ? 'Completed' : 'None yet'} hint={last ? fmtDateTime(last.date) : 'run one from the Simulator'} tone={last ? 'green' : 'orange'} />
      </div>

      <div className="two-col">
        <div className="card">
          <h3 className="card-title">Algorithm performance</h3>
          {chartData.length === 0 ? (
            <EmptyState icon={Activity} title="No data yet" text="Run simulations to see how the algorithms perform." />
          ) : (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} interval={0} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }} cursor={{ fill: 'var(--hover)' }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Avg waiting" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Avg turnaround" fill="#4f8cff" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          <p className="muted small">Averages over all saved simulations of each algorithm (they may use different data sets).</p>
        </div>

        <div className="card">
          <div className="card-title-row">
            <h3 className="card-title">Recent simulations</h3>
            {history.length > 0 && <button className="link-btn" onClick={() => navigate('/history')}>View all</button>}
          </div>
          {history.length === 0 ? (
            <EmptyState icon={Play} title="No simulations yet" text="Your latest runs will be listed here." />
          ) : (
            <div className="table-wrap">
              <table className="table compact">
                <thead><tr><th>When</th><th>Algorithm</th><th>Avg WT</th><th>Avg TAT</th></tr></thead>
                <tbody>
                  {history.slice(0, 5).map((h) => (
                    <tr key={h.id}><td>{fmtDateTime(h.date)}</td><td><strong>{h.algorithmName}</strong></td><td>{fmt(h.avgWaiting)}</td><td>{fmt(h.avgTurnaround)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h3 className="card-title"><BookOpen size={16} /> About CPU scheduling</h3>
        <div className="info-grid">
          {INFO.map(([title, text]) => (
            <div key={title} className="info-item"><strong>{title}</strong><p>{text}</p></div>
          ))}
        </div>
      </div>
    </>
  );
}

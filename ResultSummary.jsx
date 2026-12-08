import React from 'react';
import { Clock, Hourglass, Zap, Gauge, Timer, Pause } from 'lucide-react';
import StatCard from './StatCard.jsx';
import { fmt, fmtPercent } from '../utils/format.js';

/** Row of statistic cards for one simulation result. */
export default function ResultSummary({ result }) {
  return (
    <div className="stat-grid">
      <StatCard icon={Hourglass} label="Avg Waiting Time" value={fmt(result.averages.waiting)} tone="orange" />
      <StatCard icon={Clock} label="Avg Turnaround Time" value={fmt(result.averages.turnaround)} tone="blue" />
      <StatCard icon={Zap} label="Avg Response Time" value={fmt(result.averages.response)} tone="purple" />
      <StatCard icon={Gauge} label="CPU Utilization" value={fmtPercent(result.utilization)} tone="green" hint={`busy ${result.busyTime} of ${result.totalTime}`} />
      <StatCard icon={Timer} label="Total Execution Time" value={result.totalTime} tone="blue" />
      <StatCard icon={Pause} label="CPU Idle Time" value={result.idleTime} tone="orange" />
    </div>
  );
}

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Printer, Play, BarChart3, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getAlgorithm } from '../algorithms/index.js';
import { resultToCsv, saveCsv } from '../utils/csv.js';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import GanttChart from '../components/GanttChart.jsx';
import MetricsTable from '../components/MetricsTable.jsx';
import ResultSummary from '../components/ResultSummary.jsx';

export default function Results() {
  const navigate = useNavigate();
  const { currentResult: result, notify } = useApp();

  if (!result) {
    return (
      <>
        <PageHeader title="Results Analysis" subtitle="Detailed output of the last simulation." />
        <div className="card">
          <EmptyState icon={BarChart3} title="No results to show" text="Run a simulation, or open one from the history page.">
            <button className="btn btn-primary" onClick={() => navigate('/simulator')}><Play size={16} /> Go to Simulator</button>
          </EmptyState>
        </div>
      </>
    );
  }

  const algo = getAlgorithm(result.algorithmId);
  const ids = result.processes.map((p) => p.id).sort();

  const exportCsv = async () => {
    const name = `${result.algorithmId}-results.csv`;
    const res = await saveCsv(name, resultToCsv(result));
    if (res?.ok) notify('success', res.path ? `Saved to ${res.path}` : 'CSV file exported.');
    else if (!res?.canceled) notify('error', res?.error || 'Could not save the CSV file.');
  };

  return (
    <>
      <div className="print-only print-title">
        <h2>CPU Scheduling Simulator – Results</h2>
        <p>{new Date().toLocaleString()}</p>
      </div>

      <PageHeader
        title="Results Analysis"
        subtitle={`${algo.fullName}${result.options?.timeQuantum ? ` · time quantum ${result.options.timeQuantum}` : ''}`}
        actions={
          <>
            <button className="btn btn-ghost" onClick={() => navigate('/simulator')}><Play size={16} /> Run again</button>
            <button className="btn btn-ghost" onClick={exportCsv}><Download size={16} /> Export CSV</button>
            <button className="btn btn-primary" onClick={() => window.print()}><Printer size={16} /> Print</button>
          </>
        }
      />

      <ResultSummary result={result} />

      <div className="card">
        <h3 className="card-title">Execution order</h3>
        <div className="order-chips">
          {result.executionOrder.map((pid, i) => (
            <React.Fragment key={i}>
              <span className="chip chip-strong">{pid}</span>
              {i < result.executionOrder.length - 1 && <ArrowRight size={14} className="muted" />}
            </React.Fragment>
          ))}
        </div>
        <p className="muted small">Context switches between processes: {result.contextSwitches}</p>
      </div>

      <div className="card">
        <h3 className="card-title">Gantt chart</h3>
        <GanttChart timeline={result.timeline} processIds={ids} totalTime={result.totalTime} />
      </div>

      <div className="card">
        <h3 className="card-title">Process-wise metrics</h3>
        <MetricsTable result={result} />
        <p className="formula">TAT = CT − AT &nbsp;·&nbsp; WT = TAT − BT &nbsp;·&nbsp; RT = first CPU start − AT &nbsp;·&nbsp; CPU utilization = busy time ÷ total time × 100</p>
      </div>
    </>
  );
}

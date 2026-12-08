import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Activity, CheckCircle2, Clock3, Cpu, Pause, Play, RotateCcw, SkipBack, SkipForward, Timer, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getAlgorithm } from '../algorithms/index.js';
import PageHeader from '../components/PageHeader.jsx';
import './LiveScheduling.css';

const SPEEDS = [0.5, 1, 2, 4];

function segmentAt(timeline, time) {
  return timeline.find((s) => s.start <= time && time < s.end) || null;
}

// Derive a view of the scheduler's state from the real algorithm timeline.
// No scheduling decisions are made here: execution slices remain authoritative.
function makeFrame(time, result, processes, algorithmId) {
  const timeline = result.algorithmId === 'rr' ? (result.executionSlices || result.timeline) : result.timeline;
  const current = segmentAt(timeline, time);
  const consumed = new Map(processes.map((p) => [String(p.id), 0]));
  timeline.forEach((s) => {
    if (s.pid !== null && s.start < time) {
      const used = Math.max(0, Math.min(s.end, time) - s.start);
      consumed.set(s.pid, (consumed.get(s.pid) || 0) + used);
    }
  });
  const remaining = new Map(processes.map((p) => [String(p.id), Math.max(0, Number(p.burst) - (consumed.get(String(p.id)) || 0))]));
  const completed = processes.filter((p) => remaining.get(String(p.id)) === 0 && Number(p.arrival) <= time);
  const runningId = current?.pid ?? null;
  const waiting = processes.filter((p) => Number(p.arrival) <= time && remaining.get(String(p.id)) > 0 && String(p.id) !== String(runningId));
  const order = processes.map((p, i) => ({ ...p, _order: i }));
  const sorters = {
    fcfs: (a, b) => Number(a.arrival) - Number(b.arrival) || a._order - b._order,
    sjf: (a, b) => Number(a.burst) - Number(b.burst) || Number(a.arrival) - Number(b.arrival) || a._order - b._order,
    srtf: (a, b) => remaining.get(String(a.id)) - remaining.get(String(b.id)) || Number(a.arrival) - Number(b.arrival) || a._order - b._order,
    'priority-np': (a, b) => Number(a.priority ?? 0) - Number(b.priority ?? 0) || Number(a.arrival) - Number(b.arrival) || a._order - b._order,
    'priority-p': (a, b) => Number(a.priority ?? 0) - Number(b.priority ?? 0) || Number(a.arrival) - Number(b.arrival) || a._order - b._order,
  };
  let ready;
  if (algorithmId === 'rr') {
    // Replay completed RR slices to recover the FIFO queue, including the
    // engine's rule that arrivals at a quantum boundary precede re-queueing.
    const queue = [];
    const rrRemaining = new Map(processes.map((p) => [String(p.id), Number(p.burst)]));
    const arrivals = [...order].sort((a, b) => Number(a.arrival) - Number(b.arrival) || a._order - b._order);
    let next = 0;
    const enqueueThrough = (limit) => {
      while (next < arrivals.length && Number(arrivals[next].arrival) <= limit) queue.push(arrivals[next++]);
    };
    for (const s of timeline) {
      if (s.start > time) break;
      enqueueThrough(s.start);
      if (s.pid !== null) {
        const idx = queue.findIndex((p) => String(p.id) === String(s.pid));
        if (idx >= 0) queue.splice(idx, 1);
      }
      enqueueThrough(Math.min(s.end, time));
      if (s.end <= time && s.pid !== null) {
        const left = (rrRemaining.get(String(s.pid)) || 0) - (s.end - s.start);
        rrRemaining.set(String(s.pid), left);
        if (left > 0 && !queue.some((p) => String(p.id) === String(s.pid))) queue.push(order.find((p) => String(p.id) === String(s.pid)));
      } else if (s.end > time) break;
    }
    enqueueThrough(time);
    ready = queue.filter((p) => remaining.get(String(p.id)) > 0 && String(p.id) !== String(runningId));
  } else {
    ready = waiting.sort(sorters[algorithmId] || sorters.fcfs);
  }
  const newArrivals = processes.filter((p) => Number(p.arrival) > time);
  return { time, current, runningId, remaining, completed, ready, newArrivals };
}

function buildEventLog(frames, processes, result) {
  const events = [];
  let prevRunning = null;
  let prevReady = new Set();
  let prevCompleted = new Set();
  let prevIdle = false;
  frames.forEach((f) => {
    const nowCompleted = new Set(f.completed.map((p) => String(p.id)));
    processes.filter((p) => Number(p.arrival) === f.time).forEach((p) => events.push({ time: f.time, type: 'arrival', text: `Process ${p.id} arrived.` }));
    f.ready.forEach((p) => {
      const id = String(p.id);
      if (!prevReady.has(id) && id !== String(f.runningId) && !prevCompleted.has(id)) events.push({ time: f.time, type: 'queue', text: `Process ${id} entered the Ready Queue.` });
    });
    if (prevRunning && prevRunning !== f.runningId && !nowCompleted.has(prevRunning)) events.push({ time: f.time, type: 'preempt', text: `Process ${prevRunning} was preempted / yielded the CPU.` });
    if (f.runningId && prevRunning !== f.runningId) events.push({ time: f.time, type: 'run', text: `CPU started executing ${f.runningId}.` });
    nowCompleted.forEach((id) => { if (!prevCompleted.has(id)) events.push({ time: f.time, type: 'complete', text: `Process ${id} completed.` }); });
    const idleNow = f.current?.pid === null;
    if (idleNow && !prevIdle) events.push({ time: f.time, type: 'idle', text: 'CPU is idle until the next arrival.' });
    prevIdle = idleNow;
    prevRunning = f.runningId;
    prevReady = new Set(f.ready.map((p) => String(p.id)));
    prevCompleted = nowCompleted;
  });
  if (result?.algorithmId === 'rr') {
    const slices = result.executionSlices || result.timeline;
    const left = new Map(processes.map((p) => [String(p.id), Number(p.burst)]));
    slices.forEach((slice) => {
      if (slice.pid === null) return;
      const id = String(slice.pid);
      const remaining = (left.get(id) || 0) - (slice.end - slice.start);
      left.set(id, remaining);
      if (remaining > 0 && slice.end < result.totalTime) {
        events.push({ time: slice.end, type: 'quantum', text: `Round Robin quantum expired: ${id} returned to the back of the Ready Queue (${remaining} remaining).` });
      }
    });
  }
  return events.sort((a, b) => a.time - b.time);
}

function ProcessCard({ process, remaining, state }) {
  return <div className={`live-process-card ${state}`} key={process.id}>
    <span className="live-pid">{process.id}</span>
    <span className="live-process-detail">{state === 'new' ? `AT ${process.arrival} · BT ${process.burst}` : `Remaining ${remaining}`}</span>
    {state === 'done' && <CheckCircle2 size={16} />}
  </div>;
}

export default function LiveScheduling() {
  const { processes, included, simConfig, setSimConfig, runSimulation, notify } = useApp();
  const [result, setResult] = useState(null);
  const [clock, setClock] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const intervalRef = useRef(null);
  const algo = getAlgorithm(simConfig.algorithmId);
  const quantum = Number(simConfig.quantum);
  const frames = useMemo(() => result ? Array.from({ length: Math.max(0, Math.floor(result.totalTime)) + 1 }, (_, t) => makeFrame(t, result, included, result.algorithmId)) : [], [result, included]);
  const events = useMemo(() => result ? buildEventLog(frames, included, result) : [], [result, frames, included]);
  const frame = frames[Math.min(clock, frames.length - 1)] || null;
  const total = result?.totalTime || 0;
  const done = Boolean(result && clock >= total);

  const stopTimer = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
  }, []);
  useEffect(() => () => stopTimer(), [stopTimer]);
  useEffect(() => {
    stopTimer();
    if (!playing || !result) return undefined;
    intervalRef.current = setInterval(() => setClock((t) => Math.min(total, t + 1)), 1000 / speed);
    return stopTimer;
  }, [playing, result, speed, total, stopTimer]);
  useEffect(() => { if (done && playing) setPlaying(false); }, [done, playing]);

  const start = () => {
    if (!included.length) { notify('error', 'Add or include at least one process before starting Live Scheduling.'); return; }
    try {
      const response = runSimulation();
      if (!response?.ok) return;
      setResult(response.result); setClock(0); setPlaying(false); stopTimer();
    } catch (error) { notify('error', error.message || 'Unable to start live simulation.'); }
  };
  const reset = () => { setPlaying(false); stopTimer(); setClock(0); setResult(null); };
  const step = (delta) => { setPlaying(false); stopTimer(); setClock((t) => Math.max(0, Math.min(total, t + delta))); };
  const visibleEvents = events.filter((e) => e.time <= clock);
  const liveTimeline = result?.algorithmId === 'rr' ? (result.executionSlices || result.timeline) : result?.timeline;
  const visibleSegments = liveTimeline?.filter((s) => s.start <= clock).map((s) => ({ ...s, displayEnd: Math.min(s.end, Math.max(clock + 1, s.start)) })).filter((s) => s.displayEnd > s.start) || [];
  const progress = frame?.current && frame.current.pid !== null ? ((clock - frame.current.start) / (frame.current.end - frame.current.start)) * 100 : 0;

  return <div className="live-page">
    <PageHeader title="Live Scheduling · 2D Animation" subtitle="Watch real scheduling output unfold as processes arrive, wait, execute and complete."
      actions={<><button className="btn btn-ghost" onClick={reset}><RotateCcw size={16}/> Reset</button><button className="btn btn-primary" onClick={start}><Play size={16}/> Start Simulation</button></>} />

    <section className="live-toolbar card">
      <div className="live-toolbar-left"><span className="live-label">ALGORITHM</span><select value={simConfig.algorithmId} onChange={(e) => { setSimConfig((c) => ({ ...c, algorithmId: e.target.value })); reset(); }}>
        <option value="fcfs">FCFS</option><option value="sjf">SJF</option><option value="srtf">SRTF</option><option value="priority-np">Priority Non-Preemptive</option><option value="priority-p">Priority Preemptive</option><option value="rr">Round Robin</option>
      </select>{algo.usesQuantum && <label className="live-quantum">Time Quantum <input type="number" min="1" step="1" value={simConfig.quantum} onChange={(e) => { setSimConfig((c) => ({ ...c, quantum: e.target.value })); reset(); }}/></label>}</div>
      <div className="live-toolbar-right"><span className="live-label">SPEED</span>{SPEEDS.map((s) => <button key={s} className={`live-speed ${speed === s ? 'active' : ''}`} onClick={() => setSpeed(s)}>{s}x</button>)}</div>
    </section>

    {!result ? <div className="card live-empty"><div className="live-empty-icon"><Activity size={30}/></div><h3>Ready to animate your schedule</h3><p>Choose an algorithm above, then press Start Simulation. The timeline is generated by your existing scheduling engine.</p><div className="live-input-summary">{included.length} included process{included.length === 1 ? '' : 'es'} · {algo.name}{algo.usesQuantum ? ` · Quantum ${quantum}` : ''}</div></div> : <>
      <section className="live-stat-grid">
        {[['Simulation Clock', `${clock} / ${total}`, Clock3], ['Current Process', frame?.runningId || '—', Cpu], ['CPU Status', frame?.runningId ? 'RUNNING' : 'IDLE', Activity], ['Completed', `${frame?.completed.length || 0} / ${included.length}`, CheckCircle2], ['Ready Queue', frame?.ready.length || 0, Zap], ['Remaining', frame?.newArrivals.length + frame?.ready.length + (frame?.runningId ? 1 : 0), Timer]].map(([label, value, Icon]) => <div className="live-stat card" key={label}><Icon size={17}/><div><span>{label}</span><strong>{value}</strong></div></div>)}
      </section>

      <section className="live-stage">
        <div className="live-panel card"><div className="live-panel-heading"><span className="live-dot dot-new"/> <h3>NEW ARRIVALS</h3><span className="live-count">{frame?.newArrivals.length || 0}</span></div><div className="live-process-list">{frame?.newArrivals.length ? frame.newArrivals.map((p) => <ProcessCard key={p.id} process={p} state="new"/>) : <div className="live-placeholder">All processes have arrived</div>}</div></div>
        <div className="live-panel card"><div className="live-panel-heading"><span className="live-dot dot-ready"/> <h3>READY QUEUE</h3><span className="live-count">{frame?.ready.length || 0}</span></div><div className="live-process-list">{frame?.ready.length ? frame.ready.map((p, i) => <div className="live-queue-item" key={p.id} style={{ animationDelay: `${i * 45}ms` }}><span className="queue-position">{i + 1}</span><ProcessCard process={p} remaining={frame.remaining.get(String(p.id))} state="ready"/></div>) : <div className="live-placeholder">Queue is empty</div>}</div></div>
        <div className={`live-cpu-panel card ${frame?.runningId ? 'is-running' : 'is-idle'}`}><div className="live-panel-heading"><span className={`live-dot ${frame?.runningId ? 'dot-running' : 'dot-idle'}`}/><h3>CPU EXECUTION</h3><span className={`cpu-status ${frame?.runningId ? 'running' : 'idle'}`}>{frame?.runningId ? 'RUNNING' : 'IDLE'}</span></div><div className="cpu-visual"><div className="cpu-chip"><Cpu size={46}/><span>{frame?.runningId || 'CPU'}</span><small>{frame?.runningId ? 'PROCESS EXECUTING' : 'WAITING FOR WORK'}</small></div><div className="cpu-orbit orbit-one"/><div className="cpu-orbit orbit-two"/></div><div className="cpu-progress-head"><span>{frame?.runningId ? `Process ${frame.runningId}` : 'No active process'}</span><strong>{frame?.runningId ? `${frame.remaining.get(String(frame.runningId))} units left` : '—'}</strong></div><div className="cpu-progress"><i style={{ width: `${frame?.runningId ? Math.max(0, Math.min(100, progress)) : 0}%` }}/></div><div className="cpu-time-row"><span>Slice start <b>{frame?.current?.start ?? '—'}</b></span><span>Slice end <b>{frame?.current?.end ?? '—'}</b></span></div></div>
        <div className="live-panel card"><div className="live-panel-heading"><span className="live-dot dot-done"/><h3>COMPLETED</h3><span className="live-count done-count">{frame?.completed.length || 0}</span></div><div className="live-process-list">{frame?.completed.length ? frame.completed.map((p) => <ProcessCard key={p.id} process={p} remaining={0} state="done"/>) : <div className="live-placeholder">No completed processes yet</div>}</div></div>
      </section>

      <section className="card live-controls"><div className="live-playback"><button className="btn btn-ghost" onClick={() => step(-1)} disabled={clock <= 0}><SkipBack size={16}/> Step Backward</button>{playing ? <button className="btn btn-primary" onClick={() => setPlaying(false)}><Pause size={16}/> Pause</button> : <button className="btn btn-primary" onClick={() => { if (clock >= total) setClock(0); setPlaying(true); }} disabled={done && clock === 0}><Play size={16}/>{clock > 0 && !done ? 'Resume' : 'Play'}</button>}<button className="btn btn-ghost" onClick={() => step(1)} disabled={clock >= total}><SkipForward size={16}/> Step Forward</button></div><div className="live-scrubber"><input type="range" min="0" max={Math.max(total, 1)} step="1" value={clock} onChange={(e) => { setPlaying(false); stopTimer(); setClock(Number(e.target.value)); }}/><div><span>0</span><strong>t = {clock}</strong><span>{total}</span></div></div></section>

      <section className="card"><div className="card-title-row"><h3 className="card-title">Live Gantt Chart</h3><span className="live-muted">{algo.name}{algo.usesQuantum ? ` · Quantum ${quantum}` : ''}</span></div><div className="live-gantt-scroll"><div className="live-gantt" style={{ minWidth: `${Math.max(100, total * 54)}px` }}>{visibleSegments.map((s, i) => <div key={`${s.pid}-${s.start}-${i}`} className={`live-gantt-segment ${s.pid === null ? 'idle' : ''} ${frame?.current && frame.current.pid === s.pid && frame.current.start === s.start ? 'current' : ''}`} style={{ left: `${(s.start / Math.max(total, 1)) * 100}%`, width: `${((s.displayEnd - s.start) / Math.max(total, 1)) * 100}%` }}><b>{s.pid ?? 'IDLE'}</b><small>{s.start}–{s.end}</small></div>)}{clock > 0 && <div className="live-gantt-cursor" style={{ left: `${(clock / Math.max(total, 1)) * 100}%` }}/>}</div><div className="live-gantt-axis" style={{ minWidth: `${Math.max(100, total * 54)}px` }}>{Array.from({ length: Math.floor(total) + 1 }, (_, i) => <span key={i} style={{ left: `${(i / Math.max(total, 1)) * 100}%` }}>{i}</span>)}</div></div><div className="live-gantt-legend"><span><i className="legend-ready"/> Process execution</span><span><i className="legend-idle-live"/> CPU idle</span><span><i className="legend-cursor"/> Current time</span></div></section>

      <section className="live-bottom-grid"><div className="card"><div className="card-title-row"><h3 className="card-title">Live Event Log</h3><span className="live-muted">{visibleEvents.length} events</span></div><div className="live-event-log">{visibleEvents.length ? visibleEvents.map((e, i) => <div className={`live-event ${e.type}`} key={`${e.time}-${i}`}><time>t={e.time}</time><span>{e.text}</span></div>) : <div className="live-placeholder">Events will appear as the simulation advances</div>}</div></div><div className="card"><h3 className="card-title">Simulation Details</h3><div className="live-detail-list"><div><span>Algorithm</span><b>{result.algorithmName}</b></div><div><span>CPU Status</span><b>{frame?.runningId ? 'Running' : 'Idle'}</b></div><div><span>Total Processes</span><b>{included.length}</b></div><div><span>Completed Processes</span><b>{frame?.completed.length || 0}</b></div><div><span>Ready Queue Count</span><b>{frame?.ready.length || 0}</b></div><div><span>Remaining Processes</span><b>{included.length - (frame?.completed.length || 0)}</b></div>{algo.usesQuantum && <div><span>Time Quantum</span><b>{quantum}</b></div>}</div></div></section>
    </>}
  </div>;
}

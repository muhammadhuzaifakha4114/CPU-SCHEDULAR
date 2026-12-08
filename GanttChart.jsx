// Interactive Gantt chart drawn from the real scheduler timeline.
// - one coloured block per execution segment (process id inside)
// - time markers under every segment boundary
// - hatched blocks for CPU idle time
// - a red triangle marks a preemption point (process interrupted, work left)
// - hover tooltips, horizontal scrolling and a zoom slider
import React, { useState } from 'react';

const PALETTE = ['#4f8cff', '#f59e0b', '#22c55e', '#a855f7', '#ef4444', '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#14b8a6', '#8b5cf6', '#eab308'];

/** Stable colour per process: position of the id in the (sorted) id list. */
export function colorFor(pid, orderedIds) {
  const i = orderedIds.indexOf(pid);
  return PALETTE[(i < 0 ? 0 : i) % PALETTE.length];
}

export default function GanttChart({ timeline, processIds, totalTime }) {
  const [zoom, setZoom] = useState(1);
  const [tip, setTip] = useState(null);

  if (!timeline || timeline.length === 0) return null;

  const baseUnit = totalTime <= 20 ? 52 : totalTime <= 50 ? 38 : 30;
  const unit = baseUnit * zoom;
  const width = totalTime * unit;

  // Every distinct boundary gets a time marker.
  const ticks = [...new Set([0, ...timeline.flatMap((s) => [s.start, s.end])])].sort((a, b) => a - b);

  const showTip = (e, seg) => setTip({ x: e.clientX, y: e.clientY, seg });

  return (
    <div className="gantt">
      <div className="gantt-toolbar no-print">
        <label>
          Zoom
          <input type="range" min="0.5" max="2.5" step="0.1" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
        </label>
      </div>

      <div className="gantt-scroll">
        <div className="gantt-inner" style={{ width: width + 32 }}>
          <div className="gantt-row" style={{ width }}>
            {timeline.map((seg, i) => {
              const idle = seg.pid === null;
              const w = (seg.end - seg.start) * unit;
              return (
                <div
                  key={i}
                  className={`gantt-block${idle ? ' idle' : ''}${seg.preempted ? ' preempted' : ''}`}
                  style={{ left: seg.start * unit, width: w, background: idle ? undefined : colorFor(seg.pid, processIds) }}
                  onMouseEnter={(e) => showTip(e, seg)}
                  onMouseMove={(e) => showTip(e, seg)}
                  onMouseLeave={() => setTip(null)}
                >
                  <span className="gantt-label">{idle ? (w >= 40 ? 'IDLE' : '') : seg.pid}</span>
                </div>
              );
            })}
          </div>
          <div className="gantt-axis" style={{ width }}>
            {ticks.map((t) => (
              <span key={t} className="gantt-tick" style={{ left: t * unit }}>{t}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="gantt-legend">
        {processIds.map((id) => (
          <span key={id} className="legend-item"><i style={{ background: colorFor(id, processIds) }} />{id}</span>
        ))}
        <span className="legend-item"><i className="legend-idle" />CPU idle</span>
        <span className="legend-item"><i className="legend-preempt" />Preemption point</span>
      </div>

      {tip && (
        <div className="gantt-tooltip" style={{ left: tip.x + 14, top: tip.y + 14 }}>
          <strong>{tip.seg.pid === null ? 'CPU idle' : `Process ${tip.seg.pid}`}</strong>
          <div>Start: {tip.seg.start}</div>
          <div>Finish: {tip.seg.end}</div>
          <div>Duration: {tip.seg.end - tip.seg.start}</div>
          {tip.seg.pid !== null && (
            <div>{tip.seg.preempted ? `Preempted – ${tip.seg.remainingAfter} left` : 'Completed'}</div>
          )}
        </div>
      )}
    </div>
  );
}

// Turns raw scheduler slices into the final result object:
// Gantt timeline + per-process CT/TAT/WT/RT + averages + CPU utilisation.

/** Merge neighbouring slices of the same process and add preemption info. */
export function finalizeTimeline(slices, procs) {
  const merged = [];
  for (const s of slices) {
    if (s.end <= s.start) continue;
    const last = merged[merged.length - 1];
    if (last && last.pid === s.pid && last.end === s.start) last.end = s.end;
    else merged.push({ pid: s.pid, start: s.start, end: s.end });
  }

  // A segment is a "preemption point" when the process still has work left
  // after it (it was interrupted rather than finished).
  const remaining = new Map(procs.map((p) => [p.id, p.burst]));
  for (const seg of merged) {
    if (seg.pid === null) {
      seg.remainingAfter = null;
      seg.preempted = false;
    } else {
      const left = remaining.get(seg.pid) - (seg.end - seg.start);
      remaining.set(seg.pid, left);
      seg.remainingAfter = left;
      seg.preempted = left > 0;
    }
  }
  return merged;
}

/**
 * Build the complete result.
 *   TAT = CT - AT        WT = TAT - BT        RT = first start - AT
 *   CPU utilisation = busy time / total simulation time * 100
 * Total simulation time runs from t = 0 to the completion of the last process,
 * so an idle gap at the very beginning also counts as idle time.
 */
export function buildResult(meta, procs, slices) {
  const timeline = finalizeTimeline(slices, procs);

  const rows = procs.map((p) => {
    const segs = timeline.filter((s) => s.pid === p.id);
    const completion = segs[segs.length - 1].end;
    const firstStart = segs[0].start;
    const turnaround = completion - p.arrival;
    return {
      id: p.id,
      arrival: p.arrival,
      burst: p.burst,
      priority: p.priority,
      firstStart,
      completion,
      turnaround,
      waiting: turnaround - p.burst,
      response: firstStart - p.arrival,
    };
  });

  const totalTime = timeline.length ? timeline[timeline.length - 1].end : 0;
  const busyTime = timeline.reduce((sum, s) => (s.pid === null ? sum : sum + (s.end - s.start)), 0);
  const idleTime = totalTime - busyTime;
  const average = (key) => (rows.length ? rows.reduce((sum, r) => sum + r[key], 0) / rows.length : 0);

  let contextSwitches = 0;
  for (let i = 1; i < timeline.length; i++) {
    if (timeline[i].pid !== null && timeline[i - 1].pid !== null) contextSwitches += 1;
  }

  return {
    algorithmId: meta.id,
    algorithmName: meta.name,
    options: meta.options || {},
    processes: rows,
    timeline,
    // Preserve original execution boundaries (especially RR quantum slices)
    // for the Live Scheduling view; the legacy Gantt uses the merged timeline.
    executionSlices: slices.map((slice) => ({ ...slice })),
    executionOrder: timeline.filter((s) => s.pid !== null).map((s) => s.pid),
    totalTime,
    busyTime,
    idleTime,
    utilization: totalTime > 0 ? (busyTime / totalTime) * 100 : 0,
    averages: {
      waiting: average('waiting'),
      turnaround: average('turnaround'),
      response: average('response'),
    },
    contextSwitches,
  };
}

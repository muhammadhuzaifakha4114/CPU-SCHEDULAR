// Shared helpers used by every scheduling algorithm.
//
// Every algorithm works in two steps:
//   1. It produces a raw list of "slices": { pid, start, end }.
//      pid === null means the CPU was idle during that slice.
//   2. buildResult() (utils/metrics.js) turns the slices into the Gantt
//      timeline and calculates CT, TAT, WT, RT and the averages.
// Because the Gantt chart and the metrics both come from the same slices,
// they can never disagree with each other.

/** Copy the user's processes into plain numbers and remember the input order. */
export function prepareProcesses(processes) {
  return processes.map((p, index) => ({
    id: String(p.id),
    arrival: Number(p.arrival),
    burst: Number(p.burst),
    priority: Number(p.priority ?? 0),
    order: index, // used as the final tie-breaker, so results are consistent
  }));
}

/**
 * NON-PREEMPTIVE engine (used by FCFS, SJF and Priority-NP).
 * Whenever the CPU becomes free, pick the ready process with the best
 * `keyFn` value. Ties: earlier arrival first, then input order.
 */
export function runNonPreemptive(procs, keyFn) {
  const slices = [];
  const pending = procs.map((p) => ({ ...p }));
  let time = 0;

  while (pending.length > 0) {
    const ready = pending.filter((p) => p.arrival <= time);

    if (ready.length === 0) {
      // Nobody has arrived yet -> CPU idles until the next arrival.
      const nextArrival = Math.min(...pending.map((p) => p.arrival));
      slices.push({ pid: null, start: time, end: nextArrival });
      time = nextArrival;
      continue;
    }

    ready.sort((a, b) => keyFn(a) - keyFn(b) || a.arrival - b.arrival || a.order - b.order);
    const job = ready[0];
    slices.push({ pid: job.id, start: time, end: time + job.burst });
    time += job.burst;
    pending.splice(pending.indexOf(job), 1);
  }
  return slices;
}

/**
 * PREEMPTIVE engine (used by SRTF and Priority-P).
 * The scheduling decision is re-evaluated at time 0 and every time a new
 * process arrives or the running one finishes. These are the only moments
 * at which the best process can change.
 * Ties: keep the process that is already running (no pointless preemption),
 * then earlier arrival, then input order.
 */
export function runPreemptive(procs, keyFn) {
  const slices = [];
  const jobs = procs.map((p) => ({ ...p, remaining: p.burst }));
  let time = 0;
  let running = null;
  let unfinished = jobs.length;

  while (unfinished > 0) {
    const ready = jobs.filter((j) => j.remaining > 0 && j.arrival <= time);

    if (ready.length === 0) {
      const nextArrival = Math.min(...jobs.filter((j) => j.remaining > 0).map((j) => j.arrival));
      slices.push({ pid: null, start: time, end: nextArrival });
      time = nextArrival;
      running = null;
      continue;
    }

    ready.sort(
      (a, b) =>
        keyFn(a) - keyFn(b) ||
        (b === running) - (a === running) ||
        a.arrival - b.arrival ||
        a.order - b.order
    );
    const job = ready[0];
    running = job;

    // Run until the job finishes or the next process arrives, whichever is first.
    const futureArrivals = jobs.filter((j) => j.remaining > 0 && j.arrival > time).map((j) => j.arrival);
    const nextArrival = futureArrivals.length ? Math.min(...futureArrivals) : Infinity;
    const runFor = Math.min(job.remaining, nextArrival - time);

    slices.push({ pid: job.id, start: time, end: time + runFor });
    time += runFor;
    job.remaining -= runFor;
    if (job.remaining === 0) {
      unfinished -= 1;
      running = null;
    }
  }
  return slices;
}

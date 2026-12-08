// Round Robin (preemptive, time-sliced).
// Each process gets at most `timeQuantum` units of CPU, then goes to the back
// of the ready queue. Convention used: if a process arrives at the same moment
// a slice ends, the NEW arrival is queued before the preempted process.
import { prepareProcesses } from './common.js';
import { buildResult } from '../utils/metrics.js';

export function roundRobin(processes, options = {}) {
  const quantum = Number(options.timeQuantum);
  if (!Number.isInteger(quantum) || quantum < 1) {
    throw new Error('Time quantum must be a whole number of at least 1.');
  }

  const procs = prepareProcesses(processes);
  const jobs = procs
    .map((p) => ({ ...p, remaining: p.burst }))
    .sort((a, b) => a.arrival - b.arrival || a.order - b.order);

  const slices = [];
  const queue = [];
  let next = 0; // index of the next job (in arrival order) not yet queued
  let time = 0;
  let finished = 0;

  const enqueueArrivals = () => {
    while (next < jobs.length && jobs[next].arrival <= time) queue.push(jobs[next++]);
  };

  while (finished < jobs.length) {
    enqueueArrivals();

    if (queue.length === 0) {
      // Idle until the next process arrives.
      const nextArrival = jobs[next].arrival;
      slices.push({ pid: null, start: time, end: nextArrival });
      time = nextArrival;
      continue;
    }

    const job = queue.shift();
    const runFor = Math.min(quantum, job.remaining);
    slices.push({ pid: job.id, start: time, end: time + runFor });
    time += runFor;
    job.remaining -= runFor;

    enqueueArrivals(); // arrivals during the slice go BEFORE the preempted job
    if (job.remaining > 0) queue.push(job);
    else finished += 1;
  }

  return buildResult({ id: 'rr', name: 'Round Robin', options: { timeQuantum: quantum } }, procs, slices);
}

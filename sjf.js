// SJF - Shortest Job First (non-preemptive).
// When the CPU is free, run the ready process with the smallest burst time.
// Equal bursts: earlier arrival first, then input order.
import { prepareProcesses, runNonPreemptive } from './common.js';
import { buildResult } from '../utils/metrics.js';

export function sjf(processes) {
  const procs = prepareProcesses(processes);
  const slices = runNonPreemptive(procs, (p) => p.burst);
  return buildResult({ id: 'sjf', name: 'SJF' }, procs, slices);
}

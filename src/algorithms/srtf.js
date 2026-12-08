// SRTF - Shortest Remaining Time First (preemptive SJF).
// At every arrival the process with the smallest REMAINING time runs;
// a newly arrived shorter process preempts the running one.
import { prepareProcesses, runPreemptive } from './common.js';
import { buildResult } from '../utils/metrics.js';

export function srtf(processes) {
  const procs = prepareProcesses(processes);
  const slices = runPreemptive(procs, (job) => job.remaining);
  return buildResult({ id: 'srtf', name: 'SRTF' }, procs, slices);
}

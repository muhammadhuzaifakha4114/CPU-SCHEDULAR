// FCFS - First Come First Served (non-preemptive).
// The process that arrives first runs first. Equal arrival times are
// resolved by the order in which the processes were entered.
import { prepareProcesses, runNonPreemptive } from './common.js';
import { buildResult } from '../utils/metrics.js';

export function fcfs(processes) {
  const procs = prepareProcesses(processes);
  const slices = runNonPreemptive(procs, (p) => p.arrival);
  return buildResult({ id: 'fcfs', name: 'FCFS' }, procs, slices);
}

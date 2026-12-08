// Priority scheduling. LOWER number = HIGHER priority.
// Equal priorities: earlier arrival first (and the running process is never
// preempted by an equal-priority process), then input order.
import { prepareProcesses, runNonPreemptive, runPreemptive } from './common.js';
import { buildResult } from '../utils/metrics.js';

export function priorityNonPreemptive(processes) {
  const procs = prepareProcesses(processes);
  const slices = runNonPreemptive(procs, (p) => p.priority);
  return buildResult({ id: 'priority-np', name: 'Priority (Non-preemptive)' }, procs, slices);
}

export function priorityPreemptive(processes) {
  const procs = prepareProcesses(processes);
  const slices = runPreemptive(procs, (job) => job.priority);
  return buildResult({ id: 'priority-p', name: 'Priority (Preemptive)' }, procs, slices);
}

// Registry of all algorithms: one place to list, look up and run them.
import { fcfs } from './fcfs.js';
import { sjf } from './sjf.js';
import { srtf } from './srtf.js';
import { priorityNonPreemptive, priorityPreemptive } from './priority.js';
import { roundRobin } from './roundRobin.js';

export const ALGORITHMS = [
  {
    id: 'fcfs', name: 'FCFS', fullName: 'First Come First Served', preemptive: false, run: fcfs,
    description: 'Runs processes strictly in order of arrival. Simple, but short jobs can wait behind long ones (convoy effect).',
  },
  {
    id: 'sjf', name: 'SJF', fullName: 'Shortest Job First (Non-preemptive)', preemptive: false, run: sjf,
    description: 'Picks the ready process with the shortest burst time and lets it finish. Minimises average waiting time for non-preemptive scheduling, but long jobs may starve.',
  },
  {
    id: 'srtf', name: 'SRTF', fullName: 'Shortest Remaining Time First (Preemptive SJF)', preemptive: true, run: srtf,
    description: 'Preemptive SJF: a newly arrived process with less remaining time takes over the CPU.',
  },
  {
    id: 'priority-np', name: 'Priority (NP)', fullName: 'Priority Scheduling (Non-preemptive)', preemptive: false, run: priorityNonPreemptive,
    description: 'Runs the ready process with the highest priority (lowest number) to completion. Low-priority processes may starve.',
  },
  {
    id: 'priority-p', name: 'Priority (P)', fullName: 'Priority Scheduling (Preemptive)', preemptive: true, run: priorityPreemptive,
    description: 'A newly arrived process with a higher priority (lower number) preempts the running process.',
  },
  {
    id: 'rr', name: 'Round Robin', fullName: 'Round Robin', preemptive: true, usesQuantum: true, run: roundRobin,
    description: 'Each process receives the CPU for at most one time quantum, then waits at the back of the ready queue. Fair and responsive; performance depends on the quantum.',
  },
];

export function getAlgorithm(id) {
  return ALGORITHMS.find((a) => a.id === id) || ALGORITHMS[0];
}

/** Algorithms that exist in a preemptive and a non-preemptive version. */
const MODE_PAIRS = { sjf: 'srtf', srtf: 'sjf', 'priority-np': 'priority-p', 'priority-p': 'priority-np' };

export function hasModeChoice(id) {
  return id in MODE_PAIRS;
}

/** Switch between the preemptive and non-preemptive version of an algorithm. */
export function switchMode(id, preemptive) {
  const algo = getAlgorithm(id);
  return algo.preemptive === preemptive ? id : MODE_PAIRS[id] || id;
}

/** Run an algorithm by id. Throws an Error with a readable message on bad input. */
export function runAlgorithm(id, processes, options = {}) {
  if (!Array.isArray(processes) || processes.length === 0) {
    throw new Error('Add at least one process before running a simulation.');
  }
  return getAlgorithm(id).run(processes, options);
}

// Verifies every algorithm against hand-calculated results and invariants.
// Run with:  npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { runAlgorithm } from '../src/algorithms/index.js';

const P = (id, arrival, burst, priority = 0) => ({ id, arrival, burst, priority });
const col = (res, key) => Object.fromEntries(res.processes.map((p) => [p.id, p[key]]));
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} !== ${b}`);
const tl = (res) => res.timeline.map((s) => `${s.pid ?? 'IDLE'}:${s.start}-${s.end}`);

test('single process', () => {
  const r = runAlgorithm('fcfs', [P('P1', 0, 5)]);
  assert.deepEqual(tl(r), ['P1:0-5']);
  assert.equal(r.averages.waiting, 0);
  assert.equal(r.utilization, 100);
});

test('FCFS: same arrival, classic example', () => {
  const r = runAlgorithm('fcfs', [P('P1', 0, 24), P('P2', 0, 3), P('P3', 0, 3)]);
  assert.deepEqual(col(r, 'completion'), { P1: 24, P2: 27, P3: 30 });
  assert.deepEqual(col(r, 'waiting'), { P1: 0, P2: 24, P3: 27 });
  near(r.averages.waiting, 17);
  near(r.averages.turnaround, 27);
});

test('FCFS: unsorted input still runs by arrival time', () => {
  const r = runAlgorithm('fcfs', [P('B', 5, 2), P('A', 1, 2)]);
  assert.deepEqual(tl(r), ['IDLE:0-1', 'A:1-3', 'IDLE:3-5', 'B:5-7']);
});

test('CPU idle time and utilisation', () => {
  const r = runAlgorithm('fcfs', [P('P1', 2, 3)]);
  assert.deepEqual(tl(r), ['IDLE:0-2', 'P1:2-5']);
  assert.equal(r.idleTime, 2);
  near(r.utilization, 60);
  assert.equal(r.processes[0].response, 0);
});

test('SJF non-preemptive', () => {
  const r = runAlgorithm('sjf', [P('P1', 0, 7), P('P2', 2, 4), P('P3', 4, 1), P('P4', 5, 4)]);
  assert.deepEqual(tl(r), ['P1:0-7', 'P3:7-8', 'P2:8-12', 'P4:12-16']);
  near(r.averages.waiting, 4);
  near(r.averages.turnaround, 8);
});

test('SJF equal bursts: input order decides', () => {
  const r = runAlgorithm('sjf', [P('P1', 0, 3), P('P2', 0, 3)]);
  assert.deepEqual(tl(r), ['P1:0-3', 'P2:3-6']);
});

test('SRTF preemption and resumption', () => {
  const r = runAlgorithm('srtf', [P('P1', 0, 7), P('P2', 2, 4), P('P3', 4, 1), P('P4', 5, 4)]);
  assert.deepEqual(tl(r), ['P1:0-2', 'P2:2-4', 'P3:4-5', 'P2:5-7', 'P4:7-11', 'P1:11-16']);
  assert.deepEqual(col(r, 'waiting'), { P1: 9, P2: 1, P3: 0, P4: 2 });
  assert.deepEqual(col(r, 'response'), { P1: 0, P2: 0, P3: 0, P4: 2 });
  near(r.averages.waiting, 3);
  assert.equal(r.timeline[0].preempted, true);
  assert.equal(r.timeline[5].preempted, false);
});

test('Priority non-preemptive (lower number = higher priority)', () => {
  const r = runAlgorithm('priority-np', [P('P1', 0, 10, 3), P('P2', 0, 1, 1), P('P3', 0, 2, 4), P('P4', 0, 1, 5), P('P5', 0, 5, 2)]);
  assert.deepEqual(r.executionOrder, ['P2', 'P5', 'P1', 'P3', 'P4']);
  near(r.averages.waiting, 8.2);
});

test('Priority non-preemptive: equal priority uses arrival, then input order', () => {
  const r = runAlgorithm('priority-np', [P('A', 1, 2, 1), P('B', 0, 2, 1), P('C', 0, 2, 1)]);
  assert.deepEqual(r.executionOrder, ['B', 'C', 'A']);
});

test('Priority preemptive', () => {
  const r = runAlgorithm('priority-p', [P('P1', 0, 4, 3), P('P2', 1, 3, 1), P('P3', 2, 2, 2)]);
  assert.deepEqual(tl(r), ['P1:0-1', 'P2:1-4', 'P3:4-6', 'P1:6-9']);
  assert.deepEqual(col(r, 'waiting'), { P1: 5, P2: 0, P3: 2 });
});

test('Priority preemptive: equal priority does not preempt', () => {
  const r = runAlgorithm('priority-p', [P('P1', 0, 4, 2), P('P2', 1, 2, 2)]);
  assert.deepEqual(tl(r), ['P1:0-4', 'P2:4-6']);
});

test('Round Robin q=4, same arrival', () => {
  const r = runAlgorithm('rr', [P('P1', 0, 24), P('P2', 0, 3), P('P3', 0, 3)], { timeQuantum: 4 });
  assert.deepEqual(tl(r), ['P1:0-4', 'P2:4-7', 'P3:7-10', 'P1:10-30']);
  assert.deepEqual(col(r, 'waiting'), { P1: 6, P2: 4, P3: 7 });
  assert.deepEqual(col(r, 'response'), { P1: 0, P2: 4, P3: 7 });
});

test('Round Robin q=2 with arrivals: new arrival queued before preempted process', () => {
  const r = runAlgorithm('rr', [P('P1', 0, 5), P('P2', 1, 3), P('P3', 2, 1)], { timeQuantum: 2 });
  assert.deepEqual(tl(r), ['P1:0-2', 'P2:2-4', 'P3:4-5', 'P1:5-7', 'P2:7-8', 'P1:8-9']);
  assert.deepEqual(col(r, 'completion'), { P1: 9, P2: 8, P3: 5 });
  assert.deepEqual(col(r, 'waiting'), { P1: 4, P2: 4, P3: 2 });
});

test('Round Robin with an idle gap, and q larger than every burst (= FCFS)', () => {
  const r = runAlgorithm('rr', [P('P1', 0, 2), P('P2', 6, 2)], { timeQuantum: 10 });
  assert.deepEqual(tl(r), ['P1:0-2', 'IDLE:2-6', 'P2:6-8']);
  near(r.utilization, 50);
});

test('Round Robin rejects an invalid quantum', () => {
  assert.throws(() => runAlgorithm('rr', [P('P1', 0, 2)], { timeQuantum: 0 }));
  assert.throws(() => runAlgorithm('rr', [P('P1', 0, 2)], { timeQuantum: 1.5 }));
});

test('running with no processes throws a readable error', () => {
  assert.throws(() => runAlgorithm('fcfs', []), /at least one process/);
});

// ---- Randomised invariants + independent unit-step reference simulator ------

function rng(seed) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

/** Slow, obviously-correct reference: decides the CPU owner every single time unit. */
function reference(processes, keyOf) {
  const rem = Object.fromEntries(processes.map((p) => [p.id, p.burst]));
  const out = [];
  let running = null;
  let left = processes.length;
  for (let t = 0; left > 0; t++) {
    const ready = processes.filter((p) => p.arrival <= t && rem[p.id] > 0);
    if (!ready.length) { out.push(null); running = null; continue; }
    ready.sort((a, b) =>
      keyOf(a, rem) - keyOf(b, rem) ||
      (b.id === running) - (a.id === running) ||
      a.arrival - b.arrival || processes.indexOf(a) - processes.indexOf(b));
    running = ready[0].id;
    out.push(running);
    if (--rem[running] === 0) { left--; running = null; }
  }
  return out;
}

const expand = (res) => res.timeline.flatMap((s) => Array(s.end - s.start).fill(s.pid));

test('random datasets: invariants hold for every algorithm', () => {
  const rand = rng(12345);
  for (let round = 0; round < 300; round++) {
    const n = 1 + Math.floor(rand() * 7);
    const procs = Array.from({ length: n }, (_, i) => P(`P${i + 1}`, Math.floor(rand() * 12), 1 + Math.floor(rand() * 8), Math.floor(rand() * 4)));
    for (const id of ['fcfs', 'sjf', 'srtf', 'priority-np', 'priority-p', 'rr']) {
      const q = 1 + Math.floor(rand() * 4);
      const r = runAlgorithm(id, procs, { timeQuantum: q });

      // timeline is contiguous, starts at 0
      assert.equal(r.timeline[0].start, 0);
      for (let i = 1; i < r.timeline.length; i++) assert.equal(r.timeline[i].start, r.timeline[i - 1].end);

      for (const p of procs) {
        const segs = r.timeline.filter((s) => s.pid === p.id);
        // each process gets exactly its burst time, never before arrival
        assert.equal(segs.reduce((a, s) => a + s.end - s.start, 0), p.burst, `${id} burst`);
        assert.ok(segs[0].start >= p.arrival, `${id} ran before arrival`);
        if (!['srtf', 'priority-p', 'rr'].includes(id)) assert.equal(segs.length, 1, `${id} must not preempt`);
        const row = r.processes.find((x) => x.id === p.id);
        assert.equal(row.turnaround, row.completion - p.arrival);
        assert.equal(row.waiting, row.turnaround - p.burst);
        assert.equal(row.response, segs[0].start - p.arrival);
        assert.ok(row.waiting >= 0 && row.response >= 0);
      }

      // work conserving: CPU is idle only if nobody is ready
      for (const s of r.timeline.filter((x) => x.pid === null)) {
        for (let t = s.start; t < s.end; t++) assert.ok(!procs.some((p) => p.arrival <= t && r.processes.find((x) => x.id === p.id).completion > t));
      }

      const total = procs.reduce((a, p) => a + p.burst, 0);
      assert.equal(r.busyTime, total);
      assert.equal(r.totalTime, r.busyTime + r.idleTime);
      near(r.utilization, (total / r.totalTime) * 100);
    }

    // preemptive algorithms must match the unit-step reference exactly
    assert.deepEqual(expand(runAlgorithm('srtf', procs)), reference(procs, (p, rem) => rem[p.id]), 'srtf vs reference');
    assert.deepEqual(expand(runAlgorithm('priority-p', procs)), reference(procs, (p) => p.priority), 'priority-p vs reference');
  }
});

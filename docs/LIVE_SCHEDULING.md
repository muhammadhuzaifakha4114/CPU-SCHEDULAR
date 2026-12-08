# Live Scheduling (2D Animation)

## Open the feature

1. Start the desktop app or run the Vite development server.
2. Open **Live Scheduling** from the left sidebar.
3. Add processes in **Processes** (or load the sample processes).
4. Select one of the six algorithms. For Round Robin, enter a positive whole-number quantum.
5. Press **Start Simulation**, then **Play**. Use Pause/Resume, Reset, Step Forward/Backward, or the speed selector as needed.

## Data source and synchronization

The live page calls the existing `runSimulation()` action. It does not make scheduling decisions. The algorithm result's execution timeline drives the CPU, ready/new/completed states, event log and live Gantt chart. The existing merged `timeline` remains unchanged for legacy result screens. `executionSlices` preserves the raw slice boundaries so Round Robin quantum turns remain separately visible in Live Scheduling.

## Algorithm coverage

- FCFS: arrival-order dispatch.
- SJF: shortest ready burst first, non-preemptive.
- SRTF: shortest remaining time, preemptive.
- Priority Non-Preemptive: lowest numeric priority first.
- Priority Preemptive: higher priority (lower number) may preempt.
- Round Robin: FIFO queue, quantum boundaries and re-queue events.

## Tests

Run `npm test` from the project folder. The existing algorithm test suite exercises all six algorithms, idle periods, preemption, priority ties, Round Robin queue-boundary ordering and invalid quantum handling.

For a manual UI check, use the sample processes (P1–P5). Run each algorithm from the dropdown, step through the clock, then play at 0.5x, 1x, 2x and 4x. Use Round Robin with quantum 2 to inspect separate quantum slices and queue-return events. P5's later arrival also provides an idle-gap check after earlier jobs complete.

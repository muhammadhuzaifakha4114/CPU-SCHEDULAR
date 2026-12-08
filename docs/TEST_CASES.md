# Test Cases and Expected Results

All expected values below were calculated by hand and are checked automatically by `npm test` (`tests/algorithms.test.js`).
Notation: `P(arrival, burst, priority)`; `Gantt` entries are `process:start-end`.

## 1. Algorithm test cases

| # | Algorithm | Processes | Expected Gantt | Expected result |
|---|---|---|---|---|
| 1 | FCFS (single process) | P1(0,5) | P1:0-5 | WT 0, utilization 100% |
| 2 | FCFS (same arrival) | P1(0,24) P2(0,3) P3(0,3) | P1:0-24 P2:24-27 P3:27-30 | WT 0/24/27, avg WT 17, avg TAT 27 |
| 3 | FCFS (idle at start) | P1(2,3) | IDLE:0-2 P1:2-5 | idle 2, utilization 60%, RT 0 |
| 4 | SJF | P1(0,7) P2(2,4) P3(4,1) P4(5,4) | P1:0-7 P3:7-8 P2:8-12 P4:12-16 | avg WT 4, avg TAT 8 |
| 5 | SJF (equal bursts) | P1(0,3) P2(0,3) | P1:0-3 P2:3-6 | entry order breaks the tie |
| 6 | SRTF | same as #4 | P1:0-2 P2:2-4 P3:4-5 P2:5-7 P4:7-11 P1:11-16 | WT 9/1/0/2, avg WT 3, RT P4 = 2 |
| 7 | Priority (NP) | P1(0,10,3) P2(0,1,1) P3(0,2,4) P4(0,1,5) P5(0,5,2) | order P2 P5 P1 P3 P4 | avg WT 8.2 |
| 8 | Priority (P) | P1(0,4,3) P2(1,3,1) P3(2,2,2) | P1:0-1 P2:1-4 P3:4-6 P1:6-9 | WT P1 5, P2 0, P3 2 |
| 9 | Priority (P), equal priority | P1(0,4,2) P2(1,2,2) | P1:0-4 P2:4-6 | no preemption on a tie |
| 10 | Round Robin q=4 | P1(0,24) P2(0,3) P3(0,3) | P1:0-4 P2:4-7 P3:7-10 P1:10-30 | WT 6/4/7, RT 0/4/7 |
| 11 | Round Robin q=2 with arrivals | P1(0,5) P2(1,3) P3(2,1) | P1:0-2 P2:2-4 P3:4-5 P1:5-7 P2:7-8 P1:8-9 | CT 9/8/5, WT 4/4/2 |
| 12 | Round Robin with idle, big quantum | P1(0,2) P2(6,2), q=10 | P1:0-2 IDLE:2-6 P2:6-8 | utilization 50% |
| 13 | Round Robin, invalid quantum | quantum 0 or 1.5 | - | error is raised |

## 2. Sample data set (button "Load sample data")

| Process | Arrival | Burst | Priority |
|---|---|---|---|
| P1 | 0 | 7 | 3 |
| P2 | 2 | 4 | 1 |
| P3 | 4 | 1 | 4 |
| P4 | 5 | 4 | 2 |
| P5 | 21 | 3 | 1 |

Expected output of every algorithm (Round Robin quantum 2). CPU utilization is 19/24 = 79.17% for all, because the CPU idles from 16 to 21.

| Algorithm | Gantt chart (process:start-end) | Avg WT | Avg TAT | Avg RT | CPU util. |
|---|---|---|---|---|---|
| FCFS | P1:0-7 P2:7-11 P3:11-12 P4:12-16 IDLE:16-21 P5:21-24 | 3.80 | 7.60 | 3.80 | 79.17% |
| SJF | P1:0-7 P3:7-8 P2:8-12 P4:12-16 IDLE:16-21 P5:21-24 | 3.20 | 7 | 3.20 | 79.17% |
| SRTF | P1:0-2 P2:2-4 P3:4-5 P2:5-7 P4:7-11 P1:11-16 IDLE:16-21 P5:21-24 | 2.40 | 6.20 | 0.40 | 79.17% |
| Priority (NP) | P1:0-7 P2:7-11 P4:11-15 P3:15-16 IDLE:16-21 P5:21-24 | 4.40 | 8.20 | 4.40 | 79.17% |
| Priority (P) | P1:0-2 P2:2-6 P4:6-10 P1:10-15 P3:15-16 IDLE:16-21 P5:21-24 | 4 | 7.80 | 2.40 | 79.17% |
| Round Robin (q=2) | P1:0-2 P2:2-4 P1:4-6 P3:6-7 P2:7-9 P4:9-11 P1:11-13 P4:13-15 P1:15-16 IDLE:16-21 P5:21-24 | 4 | 7.80 | 1.20 | 79.17% |

Hand check for FCFS: CT = 7, 11, 12, 16, 24; TAT = 7, 9, 8, 11, 3 (sum 38, avg 7.60); WT = 0, 5, 7, 7, 0 (sum 19, avg 3.80).

## 3. Input validation test cases (Process Management)

| Input | Expected behaviour |
|---|---|
| Empty Process ID | "Process ID is required." |
| ID already used (case-insensitive) | "A process with ID ... already exists." |
| ID with spaces or symbols | rejected, only letters, digits, `-`, `_` |
| Arrival = -1 | "Arrival time cannot be negative." |
| Burst = 0 or -3 | "Burst time must be greater than zero." |
| Arrival or burst = 2.5 or `abc` | "... must be a whole number." |
| Priority negative or empty | rejected |
| Delete one process / Clear all | confirmation dialog first |
| Start simulation with no processes | error notification, simulation does not run |
| Round Robin quantum 0, empty or 1.5 | error message, simulation does not run |

## 4. Manual UI checklist

1. Load sample data, run each of the six algorithms, compare the Gantt charts with section 2.
2. Open Results, click Export CSV, open the file in Excel and check the values.
3. Click Print and confirm the print preview has no sidebar or buttons.
4. Run a few simulations, restart the application, confirm processes, settings and history are still there.
5. Switch Light/Dark mode and an accent colour, restart, confirm they are kept.
6. Open Comparison with all algorithms and check the star (best value) cells against section 2.

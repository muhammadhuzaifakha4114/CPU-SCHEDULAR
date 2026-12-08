# CPU Scheduling Simulator

**A professional desktop application for simulating, visualising and comparing CPU scheduling algorithms.**

Operating Systems Lab Design Project
Department of Computer Software Engineering, University of Engineering and Technology (UET), Mardan

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Introduction](#2-introduction)
3. [Problem Statement](#3-problem-statement)
4. [Motivation](#4-motivation)
5. [Project Objectives](#5-project-objectives)
6. [Scope of the Project](#6-scope-of-the-project)
7. [Operating Systems Concepts Used](#7-operating-systems-concepts-used)
8. [Technologies and Tools Used](#8-technologies-and-tools-used)
9. [System Requirements](#9-system-requirements)
10. [Installation Instructions](#10-installation-instructions)
11. [Project Setup Instructions](#11-project-setup-instructions)
12. [How to Run the Application](#12-how-to-run-the-application)
13. [How to Build the Windows EXE Installer](#13-how-to-build-the-windows-exe-installer)
14. [Complete Project Folder Structure](#14-complete-project-folder-structure)
15. [Description of Every Major Module](#15-description-of-every-major-module)
16. [CPU Scheduling Algorithms Explained](#16-cpu-scheduling-algorithms-explained)
17. [Scheduling Formulas](#17-scheduling-formulas)
18. [How to Use the Application](#18-how-to-use-the-application)
19. [Testing Instructions](#19-testing-instructions)
20. [Sample Test Cases and Expected Results](#20-sample-test-cases-and-expected-results)
21. [Screenshots of the Application](#21-screenshots-of-the-application)
22. [Advantages and Limitations](#22-advantages-and-limitations)
23. [Future Improvements](#23-future-improvements)
24. [Conclusion](#24-conclusion)
25. [References](#25-references)

---

## 1. Project Overview

The CPU Scheduling Simulator is an offline Windows desktop application built with Electron, React and Vite. The user enters a set of processes (arrival time, burst time, priority), selects a scheduling algorithm and runs a simulation. The application produces an interactive Gantt chart, per-process Completion, Turnaround, Waiting and Response times, averages, CPU utilisation and idle time. Results can be exported to CSV and printed, simulations are stored in a history, and up to six algorithms can be compared on the same data set.

Implemented algorithms: **FCFS, SJF, SRTF, Priority (non-preemptive), Priority (preemptive) and Round Robin.**
All results are produced by real scheduling logic; nothing is hard-coded.

## 2. Introduction

An operating system must decide which ready process receives the CPU next. This decision, made by the *short-term (CPU) scheduler*, strongly affects system responsiveness, throughput and fairness. Because scheduling happens in microseconds inside the kernel, it is hard to observe. This project builds a simulator that makes the decisions visible: each algorithm is executed step by step on user-supplied data and the outcome is displayed as a Gantt chart and a table of performance metrics.

## 3. Problem Statement

Students learn scheduling algorithms through hand-drawn Gantt charts, which is slow and error-prone, especially for preemptive algorithms such as SRTF and Round Robin. Comparing several algorithms on the same workload by hand is even harder. There is a need for a tool that:

- runs the algorithms exactly as defined in the theory,
- shows the resulting schedule graphically, including preemptions and idle periods,
- calculates the standard metrics correctly, and
- allows several algorithms to be compared fairly on the same data.

## 4. Motivation

- To turn the theoretical scheduling concepts of the Operating Systems course into a working, testable program.
- To give students a way to verify their hand calculations quickly.
- To practise software-engineering skills: modular design, input validation, automated testing, desktop packaging and documentation.
- To show that no algorithm is best for every workload, by letting the user experiment with different data sets.

## 5. Project Objectives

1. Implement FCFS, SJF, SRTF, preemptive and non-preemptive Priority scheduling and Round Robin with mathematically correct logic.
2. Calculate Completion, Turnaround, Waiting and Response time for every process, plus averages, CPU utilisation and idle time.
3. Generate an interactive Gantt chart from the real execution result (colours, tooltips, idle blocks, preemption markers, scrolling, zoom).
4. Provide complete process management with validation and confirmations.
5. Compare algorithms on the same data using a table and charts.
6. Save preferences and simulation history locally so they survive restarts.
7. Provide a secure Electron desktop application that can be packaged as a Windows installer and works offline.
8. Verify correctness with automated tests against hand-calculated results.

## 6. Scope of the Project

**In scope:** single-CPU scheduling of independent processes with integer arrival, burst and priority values; six algorithm variants; visualisation; metrics; CSV export and printing; comparison; history; settings (themes and defaults); Windows packaging.

**Out of scope:** multi-core scheduling, I/O bursts and blocking, multilevel queues, process synchronisation, real-time scheduling, aging, and real operating-system processes. Context-switch time is assumed to be zero.

## 7. Operating Systems Concepts Used

| Concept | How it appears in the project |
|---|---|
| Process and process attributes | Each simulated process has an ID, arrival time, burst time and priority (a simplified process control block). |
| CPU burst | The burst time is the CPU time a process needs. |
| Ready queue | Processes that have arrived and are not finished compete for the CPU; Round Robin keeps an explicit FIFO queue. |
| CPU scheduler / dispatcher | Each algorithm file plays the role of the short-term scheduler choosing the next process. |
| Preemptive vs non-preemptive scheduling | SRTF, Priority (P) and Round Robin can interrupt a running process; FCFS, SJF and Priority (NP) cannot. |
| Time quantum / time slicing | Round Robin limits each turn to the configured quantum. |
| Context switch | Counted on the Results page (switches between two different processes). |
| CPU idle time | The CPU idles when no process has arrived; shown as IDLE blocks. |
| Scheduling criteria | CPU utilisation, turnaround time, waiting time, response time. |
| Starvation and convoy effect | Discussed with each algorithm; visible when experimenting with data. |
| Priority convention | Lower number = higher priority. |

## 8. Technologies and Tools Used

| Purpose | Technology |
|---|---|
| User interface | React 18, React Router (HashRouter), Lucide React icons |
| Charts | Recharts (comparison and dashboard charts); custom React component for the Gantt chart |
| Build tool | Vite |
| Desktop application | Electron (context isolation enabled, Node integration disabled, sandbox enabled, secure preload API) |
| Installer | electron-builder (NSIS, Windows `.exe`) |
| Storage | Browser `localStorage` inside Electron (offline, no database or backend) |
| Language | JavaScript (ES modules), CSS |
| Testing | Node.js built-in test runner (`node:test`) |

## 9. System Requirements

**To use the installed application**

- Windows 10 or Windows 11, 64-bit
- 4 GB RAM, about 400 MB free disk space
- No internet connection needed

**To develop or build from source**

- Node.js 18 or newer (20 or 22 recommended) with npm
- Internet connection for the one-time `npm install`
- Building the Windows installer (`npm run dist`) should be done on Windows

## 10. Installation Instructions

**Option A: install from the built installer**

1. Run `CPU-Scheduling-Simulator-Setup-1.0.0.exe` (produced by section 13).
2. Choose the install folder and finish the wizard.
3. Start "CPU Scheduling Simulator" from the desktop or the Start menu.

**Option B: run from source**

1. Install Node.js (LTS) from <https://nodejs.org>.
2. Check the installation:
   ```bash
   node -v
   npm -v
   ```
3. Continue with section 11.

## 11. Project Setup Instructions

Open a terminal in the project folder (the one that contains `package.json`) and install the dependencies:

```bash
npm install
```

This installs React, React Router, Recharts, Lucide React, Vite, Electron and electron-builder into `node_modules/`.

## 12. How to Run the Application

| Command | What it does |
|---|---|
| `npm run electron:dev` | **Development mode.** Starts the Vite dev server and opens the Electron desktop window with hot reload. |
| `npm start` | **Production mode.** Builds the UI (`dist/`) and opens it in an Electron window. |
| `npm run dev` | Runs only the UI in a normal browser at `http://localhost:5173` (useful for quick UI work; CSV export downloads through the browser). |
| `npm run build` | Builds the UI into `dist/` only. |
| `npm test` | Runs the automated algorithm tests (no `npm install` needed). |

## 13. How to Build the Windows EXE Installer

```bash
npm run dist
```

This runs `vite build` and then `electron-builder --win --x64`. The installer is created in the `release/` folder:

```
release/CPU-Scheduling-Simulator-Setup-1.0.0.exe
```

Notes:

- The installer is an NSIS wizard (user can choose the install folder; desktop and Start-menu shortcuts are created).
- The application name and icon are configured in the `build` section of `package.json`; the icon files are in `build/` (`icon.ico`, at least 256x256).
- The first build downloads Electron and NSIS tooling, so it needs internet access.
- If the build fails because of Windows permissions, run the terminal as Administrator or enable Developer Mode.

## 14. Complete Project Folder Structure

```
cpu-scheduling-simulator/
├── electron/
│   ├── main.cjs                 Electron main process: window, security, "Save As" IPC handler
│   └── preload.cjs              Secure bridge exposing window.desktop to the page
├── build/
│   ├── icon.ico                 Windows installer / app icon
│   └── icon.png                 Window icon
├── public/
│   └── icon.svg                 Favicon
├── docs/
│   ├── TEST_CASES.md            Test cases with hand-calculated expected results
│   └── screenshots/             Screenshots used in this README (+ capture guide)
├── src/
│   ├── main.jsx                 React entry point (HashRouter + AppProvider)
│   ├── App.jsx                  Layout and routes
│   ├── algorithms/
│   │   ├── common.js            Shared non-preemptive and preemptive engines
│   │   ├── fcfs.js              First Come First Served
│   │   ├── sjf.js               Shortest Job First
│   │   ├── srtf.js              Shortest Remaining Time First
│   │   ├── priority.js          Priority (non-preemptive and preemptive)
│   │   ├── roundRobin.js        Round Robin
│   │   └── index.js             Algorithm registry and run helper
│   ├── components/              Sidebar, Topbar, Modal, ConfirmDialog, Toasts, ProcessDialog,
│   │                            GanttChart, MetricsTable, ResultSummary, StatCard, PageHeader, EmptyState
│   ├── context/
│   │   └── AppContext.jsx       Global state, persistence, notifications, confirmations
│   ├── pages/                   Dashboard, Processes, Simulator, Results, Compare, History, Settings
│   ├── styles/
│   │   └── global.css           Light/dark themes, layout, Gantt, print styles
│   └── utils/
│       ├── metrics.js           Timeline finalisation and metric calculations
│       ├── validation.js        Input validation
│       ├── csv.js               CSV generation and saving
│       ├── storage.js           localStorage wrapper
│       ├── format.js            Number/date formatting
│       └── samples.js           Sample process data
├── tests/
│   └── algorithms.test.js       Automated algorithm tests
├── index.html
├── vite.config.mjs
├── package.json
└── README.md
```

## 15. Description of Every Major Module

### Electron layer (`electron/`)
- **`main.cjs`** creates the window (default 1360x840, minimum 1000x640), loads the Vite dev server in development or `dist/index.html` in production, allows only one running instance, blocks navigation and new windows, applies a strict Content-Security-Policy in the packaged app, and provides the `save-text-file` handler that opens the native Save dialog for CSV export.
- **`preload.cjs`** is the only bridge to the page. It exposes `window.desktop` with `saveTextFile` and `getAppInfo`. Context isolation is on and Node integration is off, so page code cannot access Node.js directly.

### Scheduling algorithms (`src/algorithms/`)
Each algorithm returns a list of *slices* `{ pid, start, end }` (`pid = null` means idle). `common.js` contains the two engines used by several algorithms: a non-preemptive engine (FCFS, SJF, Priority-NP) and an event-driven preemptive engine (SRTF, Priority-P) that re-decides whenever a process arrives or finishes. `roundRobin.js` has its own ready-queue logic. `index.js` lists the algorithms and runs them by id.

### Calculation utilities (`src/utils/metrics.js`)
`buildResult` merges neighbouring slices of the same process, marks preemption points (a segment after which the process still has work left), and calculates CT, TAT, WT, RT, the three averages, total/busy/idle time, CPU utilisation and context switches. Because every screen uses this one result object, the Gantt chart and the tables can never disagree.

### Validation utilities (`src/utils/validation.js`)
Validates the Add/Edit process form (unique ID, integer values, arrival ≥ 0, burst ≥ 1, priority ≥ 0), the Round Robin quantum (integer ≥ 1) and the pre-conditions for running a simulation.

### Application state (`src/context/AppContext.jsx`)
Holds processes, selection, settings, history, current result and simulator configuration. Everything is saved to `localStorage`, so data is preserved when navigating and after restarting. It also provides toast notifications and a promise-based confirmation dialog.

### Pages (`src/pages/`)
| Page | Purpose |
|---|---|
| Dashboard | Statistics from real data (process count, algorithm count, last simulation averages and utilisation, status), welcome section, quick actions, recent history, performance chart, scheduling information. |
| Processes | Process table with Add, Edit, Delete, Clear All and Load Sample Data; dialogs, validation and confirmations. |
| Simulator | Choose algorithm, preemptive/non-preemptive mode, quantum and which processes to include; Start and Reset; shows the Gantt chart and statistics. |
| Results | Algorithm, execution order, Gantt chart, per-process table, averages, utilisation; CSV export and print. |
| Compare | Runs the selected algorithms on the same data; comparison table, four bar charts, best value highlighted per metric. |
| History | Saved simulations with date, algorithm, process count, averages and utilisation; open or delete records; clear all. |
| Settings | Light/Dark/System theme, accent colour, default algorithm, default quantum, clear history, reset settings. |

### Components (`src/components/`)
`GanttChart` draws coloured blocks from the timeline, with start/finish time markers, hatched idle blocks, red preemption markers, hover tooltips, horizontal scrolling and a zoom slider. Other components are reusable UI parts (modal, confirmation, toasts, tables, cards, sidebar, top bar).

## 16. CPU Scheduling Algorithms Explained

Conventions used everywhere: **lower priority number = higher priority**; if two candidates are equal, the process that is already running keeps the CPU, then the earlier arrival wins, then the order in which the processes were entered. If no process is ready the CPU is idle until the next arrival.

### FCFS (First Come First Served), non-preemptive
Processes run in order of arrival. Simple and fair in order, but a long process delays all later ones (*convoy effect*).

### SJF (Shortest Job First), non-preemptive
When the CPU becomes free, the ready process with the smallest burst time runs to completion. It gives the minimum average waiting time among non-preemptive algorithms, but long processes may starve and burst times must be known.

### SRTF (Shortest Remaining Time First), preemptive
The preemptive version of SJF. Whenever a process arrives, the process with the smallest *remaining* time gets the CPU. It usually gives the lowest average waiting time, at the cost of more preemptions and possible starvation of long processes.

### Priority Scheduling
Each process has a priority; the highest priority (lowest number) runs first.
- **Non-preemptive:** the running process finishes before the next is chosen.
- **Preemptive:** a newly arrived process with a higher priority interrupts the running process.
Low-priority processes may starve (the usual remedy, *aging*, is not implemented).

### Round Robin, preemptive
Processes are served in a FIFO ready queue, each for at most one **time quantum**. An unfinished process goes to the back of the queue. If a process arrives exactly when a slice ends, it is queued before the preempted process. A small quantum gives good response time but more context switches; a very large quantum behaves like FCFS.

## 17. Scheduling Formulas

```
Turnaround Time (TAT)  = Completion Time (CT) - Arrival Time (AT)
Waiting Time (WT)      = TAT - Burst Time (BT)
Response Time (RT)     = First CPU start time - Arrival Time (AT)

Average WT / TAT / RT  = sum over all processes / number of processes

CPU Utilization (%)    = (Total busy CPU time / Total simulation time) x 100
CPU Idle Time          = Total simulation time - Total busy CPU time
```

Total simulation time runs from time 0 to the completion of the last process, so idle time at the start is counted as idle.

## 18. How to Use the Application

1. **Add processes.** Open *Processes*, click **Add process** (or **Load sample data**). Enter a unique ID, arrival time, burst time and priority. Invalid input is explained under the field.
2. **Edit or delete.** Use the pencil and trash icons. Deleting and *Clear all* ask for confirmation.
3. **Run a simulation.** Open *Simulator*, choose the algorithm, the mode (preemptive or non-preemptive where available) and, for Round Robin, the time quantum. Untick any process you want to leave out. Click **Start simulation**.
4. **Read the output.** The Gantt chart and statistics appear below. Hover over a block for details, scroll horizontally or use the zoom slider for long schedules. Red corners mark preemption points; hatched blocks are CPU idle time.
5. **Analyse.** Click **Full results** to see the execution order, per-process table and averages. Use **Export CSV** to save the data or **Print** for a printable report (choose "Save as PDF" to make a PDF).
6. **Compare.** Open *Comparison*, tick the algorithms and set the Round Robin quantum. The table and charts update immediately; ★ marks the best value for that data set.
7. **History.** *History* lists every simulation. Open a record to see its results again, or delete it.
8. **Settings.** Switch Light/Dark/System theme (also via the sun/moon button in the top bar), pick an accent colour, set the default algorithm and quantum, clear the history or reset the settings.
9. **Reset.** *Reset simulation* clears the current output and restores the default configuration.

## 19. Testing Instructions

### Automated tests

```bash
npm test
```

This needs only Node.js (no `npm install`) and runs `tests/algorithms.test.js`, which contains 17 tests:

- hand-calculated examples for every algorithm (single process, same and different arrival times, equal bursts, equal priorities, idle periods, several quantum values);
- an invalid-quantum test and an empty-input test;
- 300 randomly generated data sets, each run through all six algorithms, checking: each process receives exactly its burst time, nothing runs before its arrival, the timeline is contiguous, the CPU is never idle while a process is ready, non-preemptive algorithms never split a process, and the TAT/WT/RT/utilisation formulas hold;
- SRTF and Preemptive Priority compared with an independent reference simulator that decides the CPU owner for every single time unit.

All tests are expected to pass.

### Manual tests
Follow the checklist in [`docs/TEST_CASES.md`](docs/TEST_CASES.md) (input validation, CSV export, print, persistence after restart, themes, comparison).

## 20. Sample Test Cases and Expected Results

The full list (13 algorithm cases, validation cases and a manual checklist) is in [`docs/TEST_CASES.md`](docs/TEST_CASES.md). A selection:

| Algorithm | Processes P(arrival, burst, priority) | Expected result |
|---|---|---|
| FCFS | P1(0,24) P2(0,3) P3(0,3) | Gantt P1:0-24 P2:24-27 P3:27-30; avg WT 17; avg TAT 27 |
| SJF | P1(0,7) P2(2,4) P3(4,1) P4(5,4) | P1:0-7 P3:7-8 P2:8-12 P4:12-16; avg WT 4; avg TAT 8 |
| SRTF | P1(0,7) P2(2,4) P3(4,1) P4(5,4) | P1:0-2 P2:2-4 P3:4-5 P2:5-7 P4:7-11 P1:11-16; WT 9, 1, 0, 2; avg WT 3 |
| Priority (NP) | P1(0,10,3) P2(0,1,1) P3(0,2,4) P4(0,1,5) P5(0,5,2) | Order P2, P5, P1, P3, P4; avg WT 8.2 |
| Priority (P) | P1(0,4,3) P2(1,3,1) P3(2,2,2) | P1:0-1 P2:1-4 P3:4-6 P1:6-9; WT 5, 0, 2 |
| Round Robin q=4 | P1(0,24) P2(0,3) P3(0,3) | P1:0-4 P2:4-7 P3:7-10 P1:10-30; WT 6, 4, 7 |
| FCFS with idle | P1(2,3) | IDLE:0-2 P1:2-5; utilisation 60% |

**Built-in sample data** (button *Load sample data*): P1(0,7,3) P2(2,4,1) P3(4,1,4) P4(5,4,2) P5(21,3,1), results with Round Robin quantum 2:

| Algorithm | Gantt chart (process:start-end) | Avg WT | Avg TAT | Avg RT | CPU util. |
|---|---|---|---|---|---|
| FCFS | P1:0-7 P2:7-11 P3:11-12 P4:12-16 IDLE:16-21 P5:21-24 | 3.80 | 7.60 | 3.80 | 79.17% |
| SJF | P1:0-7 P3:7-8 P2:8-12 P4:12-16 IDLE:16-21 P5:21-24 | 3.20 | 7 | 3.20 | 79.17% |
| SRTF | P1:0-2 P2:2-4 P3:4-5 P2:5-7 P4:7-11 P1:11-16 IDLE:16-21 P5:21-24 | 2.40 | 6.20 | 0.40 | 79.17% |
| Priority (NP) | P1:0-7 P2:7-11 P4:11-15 P3:15-16 IDLE:16-21 P5:21-24 | 4.40 | 8.20 | 4.40 | 79.17% |
| Priority (P) | P1:0-2 P2:2-6 P4:6-10 P1:10-15 P3:15-16 IDLE:16-21 P5:21-24 | 4 | 7.80 | 2.40 | 79.17% |
| Round Robin (q=2) | P1:0-2 P2:2-4 P1:4-6 P3:6-7 P2:7-9 P4:9-11 P1:11-13 P4:13-15 P1:15-16 IDLE:16-21 P5:21-24 | 4 | 7.80 | 1.20 | 79.17% |

CPU utilisation is 19/24 = 79.17% for every algorithm because the CPU idles from time 16 to 21 (P5 arrives late). The hand check for FCFS: CT = 7, 11, 12, 16, 24; TAT sum = 38, so avg 7.60; WT sum = 19, so avg 3.80.

## 21. Screenshots of the Application

The images are stored in [`docs/screenshots/`](docs/screenshots/). **The files currently in that folder are placeholders**; replace them with real screenshots using the same file names (see [`docs/screenshots/README.md`](docs/screenshots/README.md)) before submitting the report.

| | |
|---|---|
| **Dashboard**<br>![Dashboard](docs/screenshots/01-dashboard.png) | **Process Management**<br>![Process Management](docs/screenshots/02-processes.png) |
| **Add Process dialog with validation**<br>![Add process dialog](docs/screenshots/03-add-process-dialog.png) | **Scheduling Simulator**<br>![Simulator](docs/screenshots/04-simulator.png) |
| **Gantt chart: FCFS**<br>![FCFS Gantt chart](docs/screenshots/05-gantt-fcfs.png) | **Gantt chart: SRTF**<br>![SRTF Gantt chart](docs/screenshots/06-gantt-srtf.png) |
| **Gantt chart: Round Robin**<br>![Round Robin Gantt chart](docs/screenshots/07-gantt-rr.png) | **Results Analysis**<br>![Results](docs/screenshots/08-results.png) |
| **Algorithm Comparison**<br>![Comparison](docs/screenshots/09-comparison.png) | **Simulation History**<br>![History](docs/screenshots/10-history.png) |
| **Settings**<br>![Settings](docs/screenshots/11-settings.png) | **Light theme**<br>![Light theme](docs/screenshots/12-light-theme.png) |
| **Windows installer**<br>![Installer](docs/screenshots/13-installer.png) | |

## 22. Advantages and Limitations

**Advantages**
- Real algorithm logic, verified against hand calculations and an independent reference simulator.
- One result object feeds the Gantt chart, tables, CSV, history and comparison, so they are always consistent.
- Works fully offline; no database or server.
- Secure Electron configuration (context isolation, no Node in the renderer, sandbox, CSP).
- Clean modular code with one file per algorithm, easy to explain in a lab presentation.
- Light and dark themes, input validation, confirmations, notifications, print and CSV export.

**Limitations**
- Single CPU; no I/O bursts, blocking or multilevel queues.
- Context-switch time is assumed to be zero.
- Only integer times and priorities are supported.
- No aging, so starvation can occur in SJF, SRTF and Priority scheduling.
- Packaging targets Windows only; history is stored in the app's local storage (up to 100 simulations).

## 23. Future Improvements

- Multilevel queue and multilevel feedback queue scheduling, and aging for priority scheduling.
- I/O bursts and process states (new, ready, running, waiting, terminated).
- Context-switch overhead and multi-core scheduling.
- Step-by-step animation with a visible ready queue.
- Importing process data from CSV, exporting the Gantt chart as an image or PDF.
- Real-time scheduling algorithms (EDF, Rate Monotonic).
- macOS and Linux installers, automatic updates.

## 24. Conclusion

The project turns the CPU scheduling theory of the Operating Systems course into a working desktop tool. It implements six scheduling algorithm variants correctly, visualises each schedule with an interactive Gantt chart, computes the standard performance metrics, and allows fair comparison of algorithms on the same workload. The comparison shows the main lesson of the topic: there is no universally best algorithm; the best choice depends on the workload and the goal (low waiting time, good response time, or priority handling). Automated tests and a modular design make the results trustworthy and the code easy to understand and extend.

## 25. References

1. A. Silberschatz, P. B. Galvin, G. Gagne, *Operating System Concepts*, Wiley (CPU Scheduling chapter).
2. A. S. Tanenbaum, H. Bos, *Modern Operating Systems*, Pearson (Scheduling section).
3. W. Stallings, *Operating Systems: Internals and Design Principles*, Pearson (Uniprocessor Scheduling chapter).
4. Electron documentation: <https://www.electronjs.org/docs>
5. electron-builder documentation: <https://www.electron.build>
6. React documentation: <https://react.dev>
7. Vite documentation: <https://vitejs.dev>
8. Recharts documentation: <https://recharts.org>
9. Lucide icons: <https://lucide.dev>
10. Operating Systems course notes and lab manual, Department of Computer Software Engineering, UET Mardan.

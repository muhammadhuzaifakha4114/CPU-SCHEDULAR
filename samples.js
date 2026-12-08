// Sample data for quick testing. P5 arrives late on purpose so the CPU idles.
export const SAMPLE_PROCESSES = [
  { id: 'P1', arrival: 0, burst: 7, priority: 3 },
  { id: 'P2', arrival: 2, burst: 4, priority: 1 },
  { id: 'P3', arrival: 4, burst: 1, priority: 4 },
  { id: 'P4', arrival: 5, burst: 4, priority: 2 },
  { id: 'P5', arrival: 21, burst: 3, priority: 1 },
];

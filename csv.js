// CSV export of a simulation result.
import { fmt } from './format.js';

const cell = (v) => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const row = (...cols) => cols.map(cell).join(',');

export function resultToCsv(result) {
  const lines = [];
  lines.push(row('CPU Scheduling Simulator - Results'));
  lines.push(row('Algorithm', result.algorithmName));
  if (result.options?.timeQuantum) lines.push(row('Time Quantum', result.options.timeQuantum));
  lines.push('');
  lines.push(row('Process ID', 'Arrival Time', 'Burst Time', 'Priority', 'Completion Time', 'Turnaround Time', 'Waiting Time', 'Response Time'));
  for (const p of result.processes) {
    lines.push(row(p.id, p.arrival, p.burst, p.priority, p.completion, p.turnaround, p.waiting, p.response));
  }
  lines.push('');
  lines.push(row('Average Waiting Time', fmt(result.averages.waiting)));
  lines.push(row('Average Turnaround Time', fmt(result.averages.turnaround)));
  lines.push(row('Average Response Time', fmt(result.averages.response)));
  lines.push(row('Total Execution Time', result.totalTime));
  lines.push(row('CPU Busy Time', result.busyTime));
  lines.push(row('CPU Idle Time', result.idleTime));
  lines.push(row('CPU Utilization (%)', fmt(result.utilization)));
  lines.push('');
  lines.push(row('Gantt Chart'));
  lines.push(row('Process', 'Start', 'End', 'Duration'));
  for (const s of result.timeline) {
    lines.push(row(s.pid === null ? 'IDLE' : s.pid, s.start, s.end, s.end - s.start));
  }
  return lines.join('\r\n');
}

/** Save through the Electron "Save As" dialog, or download in a normal browser. */
export async function saveCsv(fileName, content) {
  if (window.desktop?.saveTextFile) {
    return window.desktop.saveTextFile(fileName, content);
  }
  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return { ok: true };
}

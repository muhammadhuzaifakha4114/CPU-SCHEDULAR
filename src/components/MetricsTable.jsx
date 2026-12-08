import React from 'react';
import { fmt } from '../utils/format.js';

/** Per-process table (CT, TAT, WT, RT) with an averages row. */
export default function MetricsTable({ result }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Process</th><th>Arrival</th><th>Burst</th><th>Priority</th>
            <th>Completion (CT)</th><th>Turnaround (TAT)</th><th>Waiting (WT)</th><th>Response (RT)</th>
          </tr>
        </thead>
        <tbody>
          {result.processes.map((p) => (
            <tr key={p.id}>
              <td><strong>{p.id}</strong></td>
              <td>{p.arrival}</td><td>{p.burst}</td><td>{p.priority}</td>
              <td>{p.completion}</td><td>{p.turnaround}</td><td>{p.waiting}</td><td>{p.response}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={5}>Average</td>
            <td>{fmt(result.averages.turnaround)}</td>
            <td>{fmt(result.averages.waiting)}</td>
            <td>{fmt(result.averages.response)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

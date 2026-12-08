// Input validation for processes and simulations.

const INTEGER = /^-?\d+$/;
const ID_PATTERN = /^[A-Za-z0-9_-]+$/;
export const MAX_VALUE = 100000;

/** Parse text into an integer, or return null when it is not a valid integer. */
function toInteger(text) {
  const s = String(text ?? '').trim();
  return INTEGER.test(s) ? Number(s) : null;
}

/** Suggest the next free process id: P1, P2, ... */
export function nextProcessId(processes) {
  const used = new Set(processes.map((p) => p.id.toLowerCase()));
  let n = processes.length + 1;
  while (used.has(`p${n}`)) n += 1;
  return `P${n}`;
}

/**
 * Validate the values typed in the Add/Edit dialog.
 * @param values   { id, arrival, burst, priority } as strings
 * @param existing the current process list
 * @param editingId id of the process being edited (it may keep its own id)
 * @returns { valid, errors, value }  value holds the cleaned numbers when valid
 */
export function validateProcess(values, existing, editingId = null) {
  const errors = {};
  const id = String(values.id ?? '').trim();

  if (!id) errors.id = 'Process ID is required.';
  else if (id.length > 12) errors.id = 'Process ID can have at most 12 characters.';
  else if (!ID_PATTERN.test(id)) errors.id = 'Use only letters, digits, "-" and "_" (no spaces).';
  else if (existing.some((p) => p.id.toLowerCase() === id.toLowerCase() && p.id !== editingId)) {
    errors.id = `A process with ID "${id}" already exists.`;
  }

  const arrival = toInteger(values.arrival);
  if (String(values.arrival ?? '').trim() === '') errors.arrival = 'Arrival time is required.';
  else if (arrival === null) errors.arrival = 'Arrival time must be a whole number.';
  else if (arrival < 0) errors.arrival = 'Arrival time cannot be negative.';
  else if (arrival > MAX_VALUE) errors.arrival = `Arrival time cannot exceed ${MAX_VALUE}.`;

  const burst = toInteger(values.burst);
  if (String(values.burst ?? '').trim() === '') errors.burst = 'Burst time is required.';
  else if (burst === null) errors.burst = 'Burst time must be a whole number.';
  else if (burst <= 0) errors.burst = 'Burst time must be greater than zero.';
  else if (burst > MAX_VALUE) errors.burst = `Burst time cannot exceed ${MAX_VALUE}.`;

  const priority = toInteger(values.priority);
  if (String(values.priority ?? '').trim() === '') errors.priority = 'Priority is required (use 0 if unused).';
  else if (priority === null) errors.priority = 'Priority must be a whole number.';
  else if (priority < 0) errors.priority = 'Priority cannot be negative.';
  else if (priority > MAX_VALUE) errors.priority = `Priority cannot exceed ${MAX_VALUE}.`;

  const valid = Object.keys(errors).length === 0;
  return { valid, errors, value: valid ? { id, arrival, burst, priority } : null };
}

/** Validate the time quantum text. Returns an error message or null. */
export function validateQuantum(text) {
  const q = toInteger(text);
  if (String(text ?? '').trim() === '') return 'Time quantum is required.';
  if (q === null) return 'Time quantum must be a whole number.';
  if (q < 1) return 'Time quantum must be at least 1.';
  if (q > MAX_VALUE) return `Time quantum cannot exceed ${MAX_VALUE}.`;
  return null;
}

/** Check that a simulation can run. Returns an error message or null. */
export function validateSimulation(processes, algorithm, quantumText) {
  if (!processes.length) return 'There are no processes to simulate. Add processes in Process Management first.';
  if (algorithm.usesQuantum) return validateQuantum(quantumText);
  return null;
}

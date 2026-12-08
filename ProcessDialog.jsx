import React, { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import { validateProcess, nextProcessId } from '../utils/validation.js';

const EMPTY = { id: '', arrival: '0', burst: '', priority: '1' };

/** Add / Edit dialog. `editing` is the process being edited, or null for "add". */
export default function ProcessDialog({ open, editing, processes, onSave, onClose }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  // Reset the form every time the dialog opens.
  useEffect(() => {
    if (!open) return;
    setErrors({});
    setValues(
      editing
        ? { id: editing.id, arrival: String(editing.arrival), burst: String(editing.burst), priority: String(editing.priority) }
        : { ...EMPTY, id: nextProcessId(processes) }
    );
  }, [open, editing, processes]);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const { valid, errors: errs, value } = validateProcess(values, processes, editing?.id ?? null);
    setErrors(errs);
    if (valid) onSave(value);
  };

  const field = (key, label, hint, props = {}) => (
    <div className={`field${errors[key] ? ' has-error' : ''}`}>
      <label htmlFor={`pf-${key}`}>{label}</label>
      <input id={`pf-${key}`} value={values[key]} onChange={set(key)} autoComplete="off" {...props} />
      {errors[key] ? <span className="field-error">{errors[key]}</span> : <span className="field-hint">{hint}</span>}
    </div>
  );

  return (
    <Modal
      open={open}
      title={editing ? `Edit process ${editing.id}` : 'Add process'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" form="process-form" className="btn btn-primary">{editing ? 'Save changes' : 'Add process'}</button>
        </>
      }
    >
      <form id="process-form" onSubmit={submit} noValidate>
        {field('id', 'Process ID', 'Unique, e.g. P1', { autoFocus: true, maxLength: 12 })}
        <div className="field-row">
          {field('arrival', 'Arrival time', 'Integer ≥ 0', { inputMode: 'numeric' })}
          {field('burst', 'Burst time', 'Integer ≥ 1', { inputMode: 'numeric' })}
        </div>
        {field('priority', 'Priority', 'Integer ≥ 0 — lower number = higher priority', { inputMode: 'numeric' })}
      </form>
    </Modal>
  );
}

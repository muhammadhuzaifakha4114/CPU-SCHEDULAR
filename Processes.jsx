import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Eraser, FlaskConical, ListChecks, Info } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ProcessDialog from '../components/ProcessDialog.jsx';

export default function Processes() {
  const { processes, addProcess, updateProcess, deleteProcess, clearProcesses, loadSample, confirm, notify } = useApp();
  const [dialog, setDialog] = useState({ open: false, editing: null });

  const openAdd = () => setDialog({ open: true, editing: null });
  const openEdit = (p) => setDialog({ open: true, editing: p });
  const closeDialog = () => setDialog({ open: false, editing: null });

  const save = (value) => {
    if (dialog.editing) {
      updateProcess(dialog.editing.id, value);
      notify('success', `Process ${value.id} updated.`);
    } else {
      addProcess(value);
      notify('success', `Process ${value.id} added.`);
    }
    closeDialog();
  };

  const onDelete = async (p) => {
    const ok = await confirm({ title: 'Delete process', message: `Delete process ${p.id}? This cannot be undone.`, confirmLabel: 'Delete', danger: true });
    if (ok) {
      deleteProcess(p.id);
      notify('success', `Process ${p.id} deleted.`);
    }
  };

  const onClear = async () => {
    const ok = await confirm({ title: 'Clear all processes', message: `Remove all ${processes.length} processes?`, confirmLabel: 'Clear all', danger: true });
    if (ok) {
      clearProcesses();
      notify('success', 'All processes cleared.');
    }
  };

  const onSample = async () => {
    if (processes.length > 0) {
      const ok = await confirm({ title: 'Load sample data', message: 'This replaces your current processes with the sample data set.', confirmLabel: 'Replace' });
      if (!ok) return;
    }
    loadSample();
    notify('success', 'Sample processes loaded.');
  };

  return (
    <>
      <PageHeader
        title="Process Management"
        subtitle="Define the processes that the scheduling algorithms will run."
        actions={
          <>
            <button className="btn btn-ghost" onClick={onSample} data-tip="Load a ready-made data set"><FlaskConical size={16} /> Load sample data</button>
            <button className="btn btn-ghost btn-danger-text" onClick={onClear} disabled={!processes.length} data-tip="Remove every process"><Eraser size={16} /> Clear all</button>
            <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add process</button>
          </>
        }
      />

      <div className="note"><Info size={16} /> Priority convention: a <strong>lower number means a higher priority</strong> (0 is the highest). Arrival time and burst time are in abstract time units.</div>

      <div className="card">
        {processes.length === 0 ? (
          <EmptyState icon={ListChecks} title="No processes yet" text="Add processes one by one, or load the sample data to get started.">
            <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add process</button>
            <button className="btn btn-ghost" onClick={onSample}><FlaskConical size={16} /> Load sample data</button>
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Process ID</th><th>Arrival Time</th><th>Burst Time</th><th>Priority</th><th className="col-actions">Actions</th></tr>
              </thead>
              <tbody>
                {processes.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.id}</strong></td>
                    <td>{p.arrival}</td>
                    <td>{p.burst}</td>
                    <td>{p.priority}</td>
                    <td className="col-actions">
                      <button className="icon-btn" onClick={() => openEdit(p)} data-tip="Edit" aria-label={`Edit ${p.id}`}><Pencil size={16} /></button>
                      <button className="icon-btn danger" onClick={() => onDelete(p)} data-tip="Delete" aria-label={`Delete ${p.id}`}><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ProcessDialog open={dialog.open} editing={dialog.editing} processes={processes} onSave={save} onClose={closeDialog} />
    </>
  );
}

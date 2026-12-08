import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal.jsx';

/** Confirmation dialog driven by AppContext.confirm({ title, message, ... }). */
export default function ConfirmDialog({ state, onClose }) {
  if (!state) return null;
  return (
    <Modal
      open
      title={state.title || 'Are you sure?'}
      onClose={() => onClose(false)}
      width={420}
      footer={
        <>
          <button className="btn btn-ghost" onClick={() => onClose(false)}>Cancel</button>
          <button className={`btn ${state.danger ? 'btn-danger' : 'btn-primary'}`} onClick={() => onClose(true)} autoFocus>
            {state.confirmLabel || 'Confirm'}
          </button>
        </>
      }
    >
      <div className="confirm-body">
        <AlertTriangle size={28} className={state.danger ? 'text-danger' : 'text-accent'} />
        <p>{state.message}</p>
      </div>
    </Modal>
  );
}

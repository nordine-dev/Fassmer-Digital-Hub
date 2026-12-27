import { useEffect, useRef } from 'react';
import Alert from './Alert.jsx';
import Button from './Button.jsx';

/** Native modal dialog: the browser handles focus trapping and Escape. */
export default function ConfirmDialog({ open, title, children, confirmLabel, confirmVariant = 'danger', busy, error, onConfirm, onCancel }) {
  const ref = useRef(null);
  useEffect(() => {
    if (open) ref.current.showModal();
    else ref.current.close();
  }, [open]);

  return (
    <dialog ref={ref} onCancel={(event) => { event.preventDefault(); if (!busy) onCancel(); }} aria-label={title} className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl p-6 text-navy-900 shadow-xl backdrop:bg-navy-900/50 backdrop:backdrop-blur-sm">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-2 mb-6 space-y-4 text-sm leading-relaxed text-navy-600">
        {children}
        {error && <Alert>{error}</Alert>}
      </div>
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={onCancel} disabled={busy}>Abbrechen</Button>
        <Button variant={confirmVariant} onClick={onConfirm} disabled={busy}>{confirmLabel}</Button>
      </div>
    </dialog>
  );
}

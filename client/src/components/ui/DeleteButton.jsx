import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { readApiError } from '../../utils/apiError.js';
import Button from './Button.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';

const CLOSED = { open: false, busy: false, error: '' };

/**
 * Deletes a record after asking. The children explain what will be lost.
 * @param {string} [iconLabel] shows only the icon, with this name for screen readers. For lists.
 */
export default function DeleteButton({ title, iconLabel, onDelete, onDeleted, children }) {
  const [dialog, setDialog] = useState(CLOSED);
  const confirm = async () => {
    setDialog({ open: true, busy: true, error: '' });
    try {
      await onDelete();
    } catch (error) {
      setDialog({ open: true, busy: false, error: readApiError(error).message });
      return;
    }
    setDialog(CLOSED);
    onDeleted();
  };
  const ask = () => setDialog({ ...CLOSED, open: true });
  return (
    <>
      {iconLabel ? (
        <button type="button" onClick={ask} aria-label={iconLabel} title="Löschen" className="inline-flex items-center justify-center rounded-md p-2 text-red-700 transition-colors hover:bg-red-50 pointer-coarse:size-11">
          <Trash2 size={18} aria-hidden="true" />
        </button>
      ) : (
        <Button variant="danger" onClick={ask}><Trash2 size={16} aria-hidden="true" />Löschen</Button>
      )}
      <ConfirmDialog {...dialog} title={title} confirmLabel="Endgültig löschen" onConfirm={confirm} onCancel={() => setDialog(CLOSED)}>
        {children}
      </ConfirmDialog>
    </>
  );
}

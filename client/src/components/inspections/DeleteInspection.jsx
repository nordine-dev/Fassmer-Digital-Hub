import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteCompletedInspection } from '../../api/inspections.js';
import { readApiError } from '../../utils/apiError.js';
import { plural } from '../../utils/format.js';
import Button from '../ui/Button.jsx';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';

const CLOSED = { open: false, busy: false, error: '' };

/** Lets admins delete a completed inspection, for example a test. */
export default function DeleteInspection({ inspection }) {
  const navigate = useNavigate();
  const [dialog, setDialog] = useState(CLOSED);
  const problems = inspection.counts?.problem ?? 0;
  const confirm = async () => {
    setDialog({ open: true, busy: true, error: '' });
    try {
      await deleteCompletedInspection(inspection._id);
      navigate('/inspections', { replace: true });
    } catch (error) {
      setDialog({ open: true, busy: false, error: readApiError(error).message });
    }
  };
  return (
    <>
      <Button variant="danger" onClick={() => setDialog({ ...CLOSED, open: true })}><Trash2 size={16} aria-hidden="true" />Löschen</Button>
      <ConfirmDialog {...dialog} title="Prüfung löschen?" confirmLabel="Endgültig löschen" onConfirm={confirm} onCancel={() => setDialog(CLOSED)}>
        <p>Das abgeschlossene Protokoll wird endgültig gelöscht{problems > 0 && `, zusammen mit ${plural(problems, 'Wartungsmangel', 'Wartungsmängeln')} und dem gesamten Verlauf`}. Das lässt sich nicht rückgängig machen.</p>
      </ConfirmDialog>
    </>
  );
}

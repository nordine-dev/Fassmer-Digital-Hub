import { FileDown } from 'lucide-react';
import { useState } from 'react';
import { downloadReport } from '../../api/inspections.js';
import { readApiError } from '../../utils/apiError.js';
import { saveFile } from '../../utils/files.js';
import Button from '../ui/Button.jsx';

export default function ReportButton({ inspection }) {
  const [state, setState] = useState({ busy: false, error: '' });
  const download = async () => {
    setState({ busy: true, error: '' });
    try {
      saveFile(await downloadReport(inspection._id), `Prüfbericht ${inspection.boatSnapshot.identificationNumber} ${inspection.inspectionDate.slice(0, 10)}.pdf`);
      setState({ busy: false, error: '' });
    } catch (error) {
      setState({ busy: false, error: readApiError(error).message });
    }
  };
  return (
    <div>
      <Button variant="secondary" onClick={download} disabled={state.busy}><FileDown size={16} aria-hidden="true" />{state.busy ? 'Wird erstellt' : 'PDF herunterladen'}</Button>
      {state.error && <p role="alert" className="mt-2 text-sm text-red-700">{state.error}</p>}
    </div>
  );
}

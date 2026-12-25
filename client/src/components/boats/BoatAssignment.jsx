import { useState } from 'react';
import { assignInspectors } from '../../api/boats.js';
import { listAssignable } from '../../api/users.js';
import { readApiError } from '../../utils/apiError.js';
import { useLoad } from '../../utils/useLoad.js';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import Card from '../ui/Card.jsx';
import Checkbox from '../ui/Checkbox.jsx';
import LoadState from '../ui/LoadState.jsx';

/** For admins: which inspectors see this boat. */
export default function BoatAssignment({ boat }) {
  const state = useLoad((signal) => listAssignable('inspector', signal), 'inspectors');
  const [selected, setSelected] = useState(() => boat.assignedInspectors.map((inspector) => inspector._id));
  const [save, setSave] = useState({ busy: false, error: '', done: false });
  const active = new Set(state.data?.map((inspector) => inspector._id));
  // Accounts that lost their role or were deactivated drop out with the next save.
  const chosen = selected.filter((id) => active.has(id));

  const toggle = (id) => {
    setSelected(selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id]);
    setSave({ busy: false, error: '', done: false });
  };
  const submit = async () => {
    setSave({ busy: true, error: '', done: false });
    try {
      const updated = await assignInspectors(boat._id, chosen);
      setSelected(updated.assignedInspectors.map((inspector) => inspector._id));
      setSave({ busy: false, error: '', done: true });
    } catch (error) {
      setSave({ busy: false, error: readApiError(error).message, done: false });
    }
  };

  return (
    <Card className="mt-6">
      <h2 className="font-semibold">Zugewiesene Prüfer</h2>
      <p className="mt-1 text-sm text-navy-600">Ohne Zuweisung sehen alle Prüfer dieses Boot. Sobald jemand zugewiesen ist, sehen es nur noch diese Personen und die Administration.</p>
      <div className="mt-4 space-y-4">
        <LoadState state={state} label="Prüfer werden geladen" />
        {state.data?.length === 0 && <p className="text-sm">Es gibt keine aktiven Prüfer.</p>}
        {state.data?.length > 0 && (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {state.data.map((inspector) => <Checkbox key={inspector._id} label={inspector.name} hint={inspector.email} value={selected.includes(inspector._id)} onChange={() => toggle(inspector._id)} />)}
            </div>
            {save.error && <Alert>{save.error}</Alert>}
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="secondary" onClick={submit} disabled={save.busy}>Zuweisung speichern</Button>
              <span role="status" className="text-sm font-medium text-emerald-800">{save.done && (chosen.length > 0 ? 'Gespeichert' : 'Gespeichert: für alle Prüfer sichtbar')}</span>
            </div>
          </>
        )}
      </div>
    </Card>
  );
}

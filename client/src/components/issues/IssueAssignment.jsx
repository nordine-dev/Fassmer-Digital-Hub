import { assignTechnician } from '../../api/issues.js';
import { listAssignable } from '../../api/users.js';
import { useForm } from '../../utils/useForm.js';
import { useLoad } from '../../utils/useLoad.js';
import Field from '../ui/Field.jsx';
import FormCard from '../ui/FormCard.jsx';
import LoadState from '../ui/LoadState.jsx';

function AssignmentForm({ issue, technicians, onUpdate }) {
  const current = issue.assignedTo;
  const known = !current || technicians.some((technician) => technician._id === current._id);
  const options = [{ value: '', label: 'Nicht zugewiesen' }, ...(known ? [] : [{ value: current._id, label: `${current.name} (nicht mehr verfügbar)` }]), ...technicians.map(({ _id, name }) => ({ value: _id, label: name }))];
  const form = useForm({ technicianId: current?._id ?? '' }, () => ({}), async ({ technicianId }) => onUpdate(await assignTechnician(issue._id, technicianId || null)));
  return (
    <FormCard title="Zuweisung" form={form} submitLabel="Zuweisen">
      <Field label="Techniker/-in" options={options} hint={technicians.length === 0 ? 'Legen Sie zuerst ein Konto mit der Rolle Techniker/-in an' : 'Techniker sehen nur Mängel, die ihnen zugewiesen sind'} {...form.field('technicianId')} />
    </FormCard>
  );
}

/** For admins: who repairs the problem. */
export default function IssueAssignment({ issue, onUpdate }) {
  const state = useLoad((signal) => listAssignable('technician', signal), 'technicians');
  return state.data ? <AssignmentForm issue={issue} technicians={state.data} onUpdate={onUpdate} /> : <LoadState state={state} label="Techniker werden geladen" />;
}

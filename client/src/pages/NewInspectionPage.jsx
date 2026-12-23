import { useNavigate, useSearchParams } from 'react-router-dom';
import { listAllBoats } from '../api/boats.js';
import { startInspection } from '../api/inspections.js';
import Alert from '../components/ui/Alert.jsx';
import BackLink from '../components/ui/BackLink.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Field from '../components/ui/Field.jsx';
import Loading from '../components/ui/Loading.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { formatDay, parseDay, todayIso } from '../utils/format.js';
import { useForm } from '../utils/useForm.js';
import { useLoad } from '../utils/useLoad.js';

function validate({ boatId, inspectionDate }) {
  const errors = {};
  if (!boatId) errors.boatId = 'Wählen Sie ein Boot';
  const date = parseDay(inspectionDate);
  if (!date) errors.inspectionDate = 'Geben Sie ein gültiges Datum im Format TT.MM.JJJJ ein';
  else if (date > todayIso()) errors.inspectionDate = 'Das Datum darf nicht in der Zukunft liegen';
  return errors;
}

function StartForm({ boats, boatId }) {
  const navigate = useNavigate();
  const known = boats.some((boat) => boat._id === boatId);
  const form = useForm({ boatId: known ? boatId : '', inspectionDate: formatDay(todayIso()) }, validate, async (values) => {
    const inspection = await startInspection({ ...values, inspectionDate: parseDay(values.inspectionDate) });
    navigate(`/inspections/${inspection._id}`, { replace: true });
  });
  const options = boats.map((boat) => ({ value: boat._id, label: `${boat.name} (${boat.identificationNumber})` }));
  return (
    <Card className="mt-6 max-w-2xl">
      <form onSubmit={form.onSubmit} noValidate className="space-y-5">
        {form.formError && <Alert>{form.formError}</Alert>}
        <Field label="Boot" options={options} placeholder="Boot wählen" hint="Ausgemusterte Boote werden nicht aufgeführt" {...form.field('boatId')} />
        <Field label="Prüfdatum" placeholder="TT.MM.JJJJ" hint="Format: TT.MM.JJJJ" maxLength={10} {...form.field('inspectionDate')} />
        <div className="flex justify-end">
          <Button type="submit" disabled={form.busy}>{form.busy ? 'Wird begonnen' : 'Prüfung beginnen'}</Button>
        </div>
      </form>
    </Card>
  );
}

export default function NewInspectionPage() {
  const boatId = useSearchParams()[0].get('boat') ?? '';
  const { data: boats, error, retry } = useLoad(listAllBoats, 'boats');
  return (
    <>
      <BackLink to={boatId ? `/boats/${boatId}` : '/inspections'}>{boatId ? 'Bootsdetails' : 'Alle Prüfungen'}</BackLink>
      <PageHeader title="Neue Prüfung" intro="Zu Beginn sind alle Prüfpunkte als nicht geprüft markiert." />
      {error && <div className="mt-6"><Alert action={<Button variant="secondary" onClick={retry}>Erneut versuchen</Button>}>{error}</Alert></div>}
      {!boats && !error && <Loading label="Boote werden geladen" />}
      {boats && <StartForm boats={boats.filter((boat) => boat.status !== 'Retired')} boatId={boatId} />}
    </>
  );
}

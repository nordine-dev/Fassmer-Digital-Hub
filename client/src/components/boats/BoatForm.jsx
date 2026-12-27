import { useState } from 'react';
import { BOAT_STATUSES, BOAT_TYPES } from '../../utils/boatOptions.js';
import { useForm } from '../../utils/useForm.js';
import { validateBoat } from '../../utils/validation.js';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import Card from '../ui/Card.jsx';
import Field from '../ui/Field.jsx';
import BoatPhotoField from './BoatPhotoField.jsx';

const EMPTY = { name: '', identificationNumber: '', type: '', manufacturer: '', yearOfManufacture: '', status: 'In service' };

export default function BoatForm({ boat = EMPTY, submitLabel, cancelTo, onSave }) {
  const initial = Object.fromEntries(Object.keys(EMPTY).map((key) => [key, String(boat[key])]));
  // undefined keeps the stored photo, null removes it, a text is a new photo.
  const [photo, setPhoto] = useState(undefined);
  const [preparing, setPreparing] = useState(false);
  const { field, onSubmit, formError, busy } = useForm(initial, validateBoat, (values) =>
    onSave({ ...values, yearOfManufacture: Number(values.yearOfManufacture), ...(photo !== undefined && { photo }) }),
  );
  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 space-y-6">
      {formError && <Alert>{formError}</Alert>}
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Card>
          <h2 className="font-semibold">Bootsdaten</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field label="Bootsname" maxLength={100} {...field('name')} />
            <Field label="Kennnummer" maxLength={30} hint="Muss eindeutig sein, zum Beispiel LB-0042" {...field('identificationNumber')} />
            <Field label="Typ" options={BOAT_TYPES} placeholder="Typ wählen" {...field('type')} />
            <Field label="Hersteller" maxLength={100} {...field('manufacturer')} />
            <Field label="Baujahr" inputMode="numeric" maxLength={4} {...field('yearOfManufacture')} />
            <Field label="Status" options={BOAT_STATUSES} {...field('status')} />
          </div>
        </Card>
        <Card>
          <BoatPhotoField boat={boat} photo={photo} onChange={setPhoto} preparing={preparing} onPreparing={setPreparing} />
        </Card>
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="secondary" to={cancelTo}>Abbrechen</Button>
        <Button type="submit" disabled={busy || preparing}>{busy ? 'Wird gespeichert' : submitLabel}</Button>
      </div>
    </form>
  );
}

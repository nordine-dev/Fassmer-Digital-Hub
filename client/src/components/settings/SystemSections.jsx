import { fetchSettings, saveSettings } from '../../api/settings.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useForm } from '../../utils/useForm.js';
import { useLoad } from '../../utils/useLoad.js';
import { LANGUAGES, PAGE_SIZES } from '../../utils/userOptions.js';
import { validateCompany, validateGeneral, validateReport, validateSecurity } from '../../utils/validation.js';
import Checkbox from '../ui/Checkbox.jsx';
import Field from '../ui/Field.jsx';
import FormCard from '../ui/FormCard.jsx';
import LoadState from '../ui/LoadState.jsx';
import LogoForm from './LogoForm.jsx';

/** Loads the settings, then shows a form for one section of them. */
function Section({ name, form: Form }) {
  const state = useLoad(fetchSettings, name);
  return state.data ? <Form initial={state.data[name]} /> : <LoadState state={state} label="Einstellungen werden geladen" />;
}

function useSectionForm(section, initial, validate, prepare = (values) => values) {
  const { reload } = useSettings();
  return useForm(initial, validate, async (values) => {
    await saveSettings(section, prepare(values));
    await reload();
  });
}

function CompanyForm({ initial }) {
  const form = useSectionForm('company', initial, validateCompany);
  return (
    <FormCard title="Unternehmensinformationen" intro="Diese Angaben stehen im Kopf der Prüfberichte." form={form}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Firmenname" maxLength={120} {...form.field('name')} />
        <Field label="Straße und Hausnummer" maxLength={120} {...form.field('street')} />
        <Field label="Postleitzahl" maxLength={12} {...form.field('postalCode')} />
        <Field label="Ort" maxLength={80} {...form.field('city')} />
        <Field label="Land" maxLength={60} {...form.field('country')} />
        <Field label="Telefon" type="tel" maxLength={40} {...form.field('phone')} />
        <Field label="E-Mail-Adresse" type="email" maxLength={254} {...form.field('email')} />
        <Field label="Website" type="url" maxLength={200} placeholder="https://" {...form.field('website')} />
      </div>
    </FormCard>
  );
}

function ReportForm({ initial }) {
  const form = useSectionForm('report', initial, validateReport);
  return (
    <FormCard title="Prüfberichte (PDF)" intro="Gilt für alle Berichte, die ab jetzt heruntergeladen werden. Der Sicherheitshinweis ist immer enthalten." form={form}>
      <Field label="Titel des Berichts" maxLength={80} {...form.field('title')} />
      <Field label="Fußzeile" multiline rows={2} maxLength={300} hint="Zum Beispiel Dokumentnummer oder Vertraulichkeitsvermerk" {...form.field('footer')} />
      <Checkbox label="Logo anzeigen" {...form.field('showLogo')} />
      <Checkbox label="Allgemeine Bemerkungen anzeigen" {...form.field('showNotes')} />
      <Checkbox label="Unterschriftenfeld anzeigen" {...form.field('showSignature')} />
    </FormCard>
  );
}

function GeneralForm({ initial }) {
  const form = useSectionForm('general', { ...initial, pageSize: String(initial.pageSize) }, validateGeneral, (values) => ({ ...values, pageSize: Number(values.pageSize) }));
  return (
    <FormCard title="Allgemeine Einstellungen" form={form}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name der Anwendung" maxLength={40} {...form.field('applicationName')} />
        <Field label="Sprache" options={LANGUAGES} hint="Derzeit ist nur Deutsch verfügbar" {...form.field('language')} />
        <Field label="Einträge je Seite" options={PAGE_SIZES} {...form.field('pageSize')} />
        <Field label="Ansprechpartner bei Problemen" maxLength={200} hint="Erscheint auf der Anmeldeseite" {...form.field('supportContact')} />
      </div>
    </FormCard>
  );
}

function SecurityForm({ initial }) {
  const start = { ...initial, sessionHours: String(initial.sessionHours ?? '') };
  const form = useSectionForm('security', start, validateSecurity, (values) => ({ ...values, sessionHours: values.sessionHours.trim() ? Number(values.sessionHours) : null }));
  return (
    <FormCard title="Zugang und Anmeldung" intro="Gilt für alle Konten. Bestehende Sitzungen behalten ihre bisherige Dauer." form={form}>
      <Checkbox label="Registrierung für alle geöffnet" hint="Neue Konten erhalten immer die Rolle Prüfer/-in. Ist die Registrierung geschlossen, legt nur die Administration Konten an." {...form.field('registrationOpen')} />
      <div className="max-w-xs">
        <Field label="Sitzungsdauer in Stunden" inputMode="numeric" maxLength={2} hint="1 bis 24. Leer: Vorgabe des Servers" {...form.field('sessionHours')} />
      </div>
    </FormCard>
  );
}

export const CompanySection = () => <><Section name="company" form={CompanyForm} /><LogoForm /></>;
export const ReportSection = () => <Section name="report" form={ReportForm} />;
export const GeneralSection = () => <Section name="general" form={GeneralForm} />;
export const AccessSection = () => <Section name="security" form={SecurityForm} />;

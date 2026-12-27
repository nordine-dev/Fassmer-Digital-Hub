import { heroUrl } from '../utils/brand.js';
import Alert from './ui/Alert.jsx';
import Button from './ui/Button.jsx';

/** Shared frame of the sign-in and registration forms: a brand panel beside the form. */
export default function AuthCard({ title, intro, submitLabel, form, footer, children }) {
  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-xl bg-white shadow-lift md:grid-cols-2">
      <div className="relative flex flex-col justify-end overflow-hidden bg-navy-900 px-6 pt-28 pb-8 sm:pt-48 sm:pb-10 text-white sm:px-10 md:min-h-[36rem]">
        {heroUrl && <img src={heroUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-navy-900 from-35% to-navy-900/10" />
        <p className="relative text-2xl leading-tight sm:text-3xl font-semibold tracking-tight lg:text-4xl">Sicherheit auf See beginnt mit der Prüfung.</p>
        <div aria-hidden="true" className="relative mt-5 h-1 w-12 rounded-full bg-accent" />
        <p className="relative mt-5 text-navy-100">Rettungsboote prüfen, Mängel erfassen und die Instandhaltung im Blick behalten.</p>
      </div>
      <section className="flex flex-col justify-center p-6 sm:p-12">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="mt-1 text-sm text-navy-600">{intro}</p>
        <form onSubmit={form.onSubmit} noValidate className="mt-6 space-y-5">
          {form.formError && <Alert>{form.formError}</Alert>}
          {children}
          <Button type="submit" className="w-full" disabled={form.busy}>
            {form.busy ? 'Bitte warten' : submitLabel}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-navy-600">{footer}</p>
      </section>
    </div>
  );
}

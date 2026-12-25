import { useState } from 'react';
import Button from '../ui/Button.jsx';

/** Shows a new temporary password. It exists only on this page and cannot be read again. */
export default function TemporaryPassword({ user, password }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
    } catch {
      // Without clipboard access the password can still be selected by hand.
    }
  };
  return (
    <section role="status" className="border border-l-4 border-navy-100 border-l-accent bg-white p-6">
      <h2 className="font-semibold">Temporäres Passwort für {user.name}</h2>
      <p className="mt-1 text-sm text-navy-600">Geben Sie es persönlich oder über einen sicheren Weg weiter. Es wird nur jetzt angezeigt und muss bei der ersten Anmeldung geändert werden.</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <code className="bg-navy-50 px-4 py-2.5 text-lg select-all">{password}</code>
        <Button variant="secondary" onClick={copy}>{copied ? 'Kopiert' : 'Kopieren'}</Button>
      </div>
    </section>
  );
}

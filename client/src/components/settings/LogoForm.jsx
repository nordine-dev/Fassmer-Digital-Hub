import { useRef, useState } from 'react';
import { deleteLogo, logoAddress, uploadLogo } from '../../api/settings.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import { readApiError } from '../../utils/apiError.js';
import { readFileBase64 } from '../../utils/files.js';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import Card from '../ui/Card.jsx';

const MAX_BYTES = 300 * 1024;

export default function LogoForm() {
  const { settings, reload } = useSettings();
  const input = useRef(null);
  const [state, setState] = useState({ busy: false, error: '' });

  const run = async (work) => {
    setState({ busy: true, error: '' });
    try {
      await work();
      await reload();
      setState({ busy: false, error: '' });
    } catch (error) {
      setState({ busy: false, error: readApiError(error).message });
    }
  };
  const choose = async (event) => {
    const [file] = event.target.files;
    event.target.value = ''; // the same file can be chosen again
    if (!file) return;
    if (!['image/png', 'image/jpeg'].includes(file.type)) setState({ busy: false, error: 'Verwenden Sie eine PNG- oder JPEG-Datei' });
    else if (file.size > MAX_BYTES) setState({ busy: false, error: 'Das Logo darf höchstens 300 KB groß sein' });
    else await run(async () => uploadLogo(await readFileBase64(file)));
  };

  return (
    <Card>
      <h2 className="text-lg font-semibold">Logo</h2>
      <p className="mt-1 text-sm text-navy-600">Erscheint im Menü, auf der Anmeldeseite und im Prüfbericht. PNG oder JPEG, höchstens 300 KB und 2000 × 2000 Pixel.</p>
      {settings.logoVersion && (
        // Both backgrounds, because the menu is dark and the report is white.
        <div className="mt-5 flex flex-wrap gap-4">
          {[['Im Menü', 'bg-navy-900'], ['Im Bericht', 'border border-navy-100 bg-white']].map(([caption, background]) => (
            <figure key={caption}>
              <div className={`flex h-20 w-52 items-center justify-center rounded-lg p-3 ${background}`}><img src={logoAddress(settings.logoVersion)} alt={`Logo: ${caption}`} className="max-h-full max-w-full" /></div>
              <figcaption className="mt-1 text-xs text-navy-600">{caption}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {state.error && <div className="mt-4"><Alert>{state.error}</Alert></div>}
      <input ref={input} type="file" accept="image/png,image/jpeg" onChange={choose} aria-label="Logodatei" className="hidden" />
      <div className="mt-5 flex flex-wrap gap-3">
        <Button onClick={() => input.current.click()} disabled={state.busy}>{state.busy ? 'Wird gespeichert' : settings.logoVersion ? 'Logo ersetzen' : 'Logo hochladen'}</Button>
        {settings.logoVersion && <Button variant="secondary" onClick={() => run(deleteLogo)} disabled={state.busy}>Logo entfernen</Button>}
      </div>
    </Card>
  );
}

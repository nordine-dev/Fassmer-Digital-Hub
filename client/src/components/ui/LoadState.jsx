import Alert from './Alert.jsx';
import Button from './Button.jsx';
import Loading from './Loading.jsx';

/** Loading and error states for a result of useLoad. Renders nothing once data is there. */
export default function LoadState({ state: { data, error, retry }, label }) {
  if (error) return <Alert action={<Button variant="secondary" onClick={retry}>Erneut versuchen</Button>}>{error}</Alert>;
  return data ? null : <Loading label={label} />;
}

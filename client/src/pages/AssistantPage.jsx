import { useState } from 'react';
import { analyzeProblem } from '../api/issues.js';
import AnalysisResult from '../components/ai/AnalysisResult.jsx';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Field from '../components/ui/Field.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { useForm } from '../utils/useForm.js';

const validate = ({ description }) => (description.trim().length < 5 ? { description: 'Beschreiben Sie den Mangel (mindestens 5 Zeichen)' } : {});

export default function AssistantPage() {
  const [analysis, setAnalysis] = useState(null);
  const form = useForm({ description: '' }, validate, async ({ description }) => {
    setAnalysis(null);
    setAnalysis(await analyzeProblem(description));
  });
  return (
    <>
      <PageHeader title="KI-Assistent" intro="Beschreiben Sie einen technischen Mangel und erhalten Sie erste Prüfschritte. Ihre Eingaben werden hier nicht gespeichert." />
      <Card className="mt-6">
        <form onSubmit={form.onSubmit} noValidate className="space-y-4">
          {form.formError && <Alert>{form.formError}</Alert>}
          <Field label="Mangelbeschreibung" multiline rows={4} maxLength={2000} placeholder="Beispiel: Die Notbeleuchtung schaltet sich nicht ein." hint="Nennen Sie die Ausrüstung und das Fehlerbild, aber keine Personennamen: Der Text kann an Google Gemini gesendet werden. Bei unmittelbarer Gefahr gelten Ihre Notfallanweisungen." {...form.field('description')} />
          <Button type="submit" disabled={form.busy}>{form.busy ? 'Wird angefragt' : 'Assistenten fragen'}</Button>
        </form>
      </Card>
      <div className="mt-6" aria-live="polite">{analysis && <AnalysisResult analysis={analysis} />}</div>
    </>
  );
}

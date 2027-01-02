import { z } from 'zod';
import { ISSUE_CATEGORIES } from '../../models/constants.js';
import { AppError } from '../../utils/AppError.js';
import { demoProvider, hazardSteps } from './demoProvider.js';
import { createGeminiProvider } from './geminiProvider.js';

// To add a provider: implement analyze() and summarize(), use it in createAiFromEnv(),
// and allow its name for AI_PROVIDER in config/env.js.
const PROVIDERS = { demo: demoProvider };

export const DISCLAIMER =
  'KI-generierte Empfehlung, keine offizielle Sicherheitsanweisung. Sie sagt nichts darüber aus, ob ein Boot sicher betrieben werden kann. Alle sicherheitsrelevanten Entscheidungen trifft qualifiziertes Fachpersonal.';
const SAFETY_ANSWER =
  'Der Assistent kann nicht beurteilen, ob ein Boot betrieben werden darf. Bitte wenden Sie sich an qualifiziertes Fachpersonal.';

const text = z.string().trim().min(1).max(1000);
const analysisSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('needs_clarification'), category: z.enum(ISSUE_CATEGORIES), questions: z.array(text).min(1).max(5) }),
  z.object({
    status: z.literal('answered'),
    category: z.enum(ISSUE_CATEGORIES),
    summary: text,
    // Only real providers name causes. The demo rules do not know enough for that.
    possibleCauses: z.array(text).max(8).optional(),
    checks: z.array(text).min(1).max(8),
    technicianRequired: z.boolean(),
    technicianReason: text,
  }),
]);
const summarySchema = z.object({ summary: text, recommendations: z.array(text).min(1).max(8) });

// Wording that would judge whether a boat may be used. AI output must never contain it.
// English and German, because a real provider may answer in either language.
const GERMAN_VERDICT = /(?<!\p{L})(un)?sicher(e|er|es|en|em)?(?!\p{L})|(see|fahr)(tüchtig|tauglich|bereit)|(betriebs|einsatz|verkehrs)(sicher|bereit|fähig|tauglich)|(?<!\p{L})(freigegeben|zugelassen)(?!\p{L})|unbedenklich|bedenkenlos|gefahrlos|(?<!\p{L})(kann|können|darf|dürfen)(?!\p{L})[^.]{0,60}(weiter|wieder|normal|uneingeschränkt)[^.]{0,40}(genutzt|benutzt|verwendet|betrieben|eingesetzt)/iu;
const VERDICT = /\b(un)?safe\b|seaworth|\b(fit|cleared|approved|ready|certified) (for|to) (use|service|sea|sail|operat\w*|launch)/i;
const GERMAN_QUESTION = /(?<!\p{L})(kann|können|darf|dürfen|soll|sollen)(?!\p{L}).*(fahren|auslaufen|einsetzen|eingesetzt|nutz|benutz|verwend|betreiben|betrieben|zu wasser).*\?/isu;
const ASKS_FOR_VERDICT = /\b(un)?safe\b|seaworth|\b(can|may|should) (we|i|it|they|the (life)?boat) (still )?(be )?(use|sail|launch|operate|go)/i;

const isVerdict = (value) => VERDICT.test(value) || GERMAN_VERDICT.test(value);
const asksForVerdict = (value) => ASKS_FOR_VERDICT.test(value) || GERMAN_VERDICT.test(value) || GERMAN_QUESTION.test(value);

/**
 * Wraps a provider. Its output is untrusted: it must match the schema and must not
 * contain a safety verdict. The disclaimer is added here, never by the provider.
 * Dangers are not left to a model: for smoke, fuel, acid and the like, the fixed steps always apply.
 * @param {object} [fallback] another AI service that answers whenever this provider fails
 */
export function createAiService(name, provider = PROVIDERS[name], fallback = null) {
  const run = async (task, schema) => {
    try {
      const output = schema.parse(await task());
      if (isVerdict(JSON.stringify(output))) throw new Error('output contained a safety verdict');
      return { ...output, source: name, disclaimer: DISCLAIMER };
    } catch (error) {
      // Zod messages can quote the output, so only the kind of failure is logged.
      console.error(`KI-Anbieter „${name}“ hat keine verwertbare Antwort geliefert (${error.name}${error.status ? ` ${error.status}` : ''})`);
      if (fallback) return null;
      throw new AppError(502, 'Der KI-Assistent kann derzeit keine Antwort geben. Bitte wenden Sie sich an eine qualifizierte Fachkraft.');
    }
  };
  return {
    async analyze(input) {
      const result = await run(() => provider.analyze(input), analysisSchema);
      if (!result) return { ...(await fallback.analyze(input)), fallback: true };
      const danger = hazardSteps(input.description);
      // A question back would only cost time in a danger, so the demo rules answer instead.
      const answer = !danger ? result : result.status === 'answered' ? { ...result, ...danger } : { ...(await demoProvider.analyze(input)), source: 'demo', disclaimer: DISCLAIMER };
      return asksForVerdict(input.description) ? { ...answer, safetyAnswer: SAFETY_ANSWER } : answer;
    },
    async summarize(issues) {
      const result = await run(() => provider.summarize(issues), summarySchema);
      return result ?? { ...(await fallback.summarize(issues)), fallback: true };
    },
  };
}

/** The provider really in use: Gemini needs a key, everything else runs on the demo rules. */
export const aiMode = (env) => (env.AI_PROVIDER === 'gemini' && env.GEMINI_API_KEY ? 'gemini' : 'demo');

export function createAiFromEnv(env) {
  const demo = createAiService('demo');
  if (aiMode(env) === 'gemini') return createAiService('gemini', createGeminiProvider({ apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL }), demo);
  if (env.AI_PROVIDER === 'gemini') console.warn('GEMINI_API_KEY fehlt: Der KI-Assistent läuft im Demo-Modus');
  return demo;
}

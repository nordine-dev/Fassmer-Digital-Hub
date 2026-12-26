import { Bot, TriangleAlert } from 'lucide-react';

const SOURCES = { demo: 'Beispielantwort nach festen Regeln', gemini: 'Antwort von Google Gemini' };

/** Frame for all AI output. The label and the disclaimer are always visible. */
export default function AiPanel({ source, fallback = false, disclaimer, children }) {
  return (
    <section aria-label="KI-Empfehlung" className="rounded-xl border border-sky-200 bg-sky-50 p-5 text-sm">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-2 font-semibold"><Bot size={18} aria-hidden="true" />KI-Empfehlung, vorläufig</span>
        {SOURCES[source] && <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-navy-700 ring-1 ring-sky-200">{fallback ? 'Gemini nicht verfügbar: Antwort nach festen Regeln' : SOURCES[source]}</span>}
      </div>
      <div className="mt-4 space-y-4 leading-relaxed">{children}</div>
      <p className="mt-5 flex gap-2 border-t border-sky-200 pt-4 text-xs leading-relaxed text-navy-700">
        <TriangleAlert size={16} aria-hidden="true" className="shrink-0" />
        {disclaimer}
      </p>
    </section>
  );
}

export function AiList({ title, items, ordered = false }) {
  const List = ordered ? 'ol' : 'ul';
  return (
    <div>
      <h3 className="font-semibold">{title}</h3>
      <List className={`mt-1.5 space-y-1 pl-5 ${ordered ? 'list-decimal' : 'list-disc'}`}>
        {items.map((item) => <li key={item}>{item}</li>)}
      </List>
    </div>
  );
}

import { Bot, LoaderCircle, RotateCcw, SendHorizontal, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { analyzeProblem } from '../../api/issues.js';
import { readApiError } from '../../utils/apiError.js';
import Alert from '../ui/Alert.jsx';
import { CONTROL } from '../ui/Field.jsx';
import AnalysisResult from './AnalysisResult.jsx';

const MAX_LENGTH = 2000; // the limit of the API
const EXAMPLES = ['Die Notbeleuchtung schaltet sich nicht ein.', 'Die Batterie entlädt sich zu schnell.', 'Eine Luke schließt nicht dicht.'];
const ICON_BUTTON = 'rounded-md p-2 text-navy-200 hover:bg-white/10 hover:text-white pointer-coarse:p-3.5';

/** The assistant as a chat in the corner of every page. Nothing is stored: reloading or signing out clears it. */
export default function AssistantChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]); // { text } from the user, { analysis } from the assistant
  const [text, setText] = useState('');
  const [state, setState] = useState({ busy: false, error: '' });
  const input = useRef(null);
  const opener = useRef(null);
  const last = useRef(null); // the newest message of the user
  const conversation = useRef(0); // answers to a cleared conversation are ignored
  // The API knows no earlier messages. After a question it gets the description again, with the reply.
  const [context, setContext] = useState('');
  const room = context ? MAX_LENGTH - context.length - 1 : MAX_LENGTH;

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  useEffect(() => {
    // Start of the newest exchange, so long answers are read from the top.
    last.current?.scrollIntoView?.({ block: 'start' });
  }, [messages, state, open]);

  const close = () => {
    setOpen(false);
    opener.current?.focus();
  };
  const clear = () => {
    conversation.current += 1;
    setMessages([]);
    setText('');
    setContext('');
    setState({ busy: false, error: '' });
    input.current?.focus();
  };

  const send = async (value) => {
    const message = value.trim();
    if (state.busy || !message) return;
    const description = context ? `${context}\n${message}` : message;
    if (description.length < 5) {
      setState({ busy: false, error: 'Beschreiben Sie den Mangel (mindestens 5 Zeichen)' });
      return;
    }
    const current = conversation.current;
    const before = messages;
    setMessages([...before, { text: message }]);
    setText('');
    setState({ busy: true, error: '' });
    try {
      const analysis = await analyzeProblem(description);
      if (current !== conversation.current) return;
      setMessages([...before, { text: message }, { analysis }]);
      // Without room for a reply, the next message starts a new description.
      setContext(analysis.status === 'needs_clarification' && description.length < MAX_LENGTH - 100 ? description : '');
      setState({ busy: false, error: '' });
    } catch (error) {
      if (current !== conversation.current) return;
      setMessages(before);
      setText(message); // nothing typed is lost
      setState({ busy: false, error: readApiError(error).message });
    }
  };
  const sendOnEnter = (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send(text);
  };

  return (
    <>
      <button
        ref={opener}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="KI-Assistent öffnen"
        aria-expanded={open}
        // Pages with a bar at the bottom mark it, so the button moves above it.
        className={`fixed right-4 bottom-4 z-20 inline-flex min-h-14 min-w-14 items-center justify-center gap-2.5 rounded-full bg-chart-1 text-sm font-semibold text-white shadow-lift transition-colors hover:bg-navy-800 sm:right-6 sm:bottom-6 sm:px-5 in-[body:has([data-bottom-bar])]:bottom-40 sm:in-[body:has([data-bottom-bar])]:bottom-32 ${open ? 'invisible' : ''}`}
      >
        <Bot size={22} aria-hidden="true" />
        <span className="hidden sm:inline">KI-Assistent</span>
      </button>

      {open && (
        <section
          role="dialog"
          aria-label="KI-Assistent"
          onKeyDown={(event) => event.key === 'Escape' && close()}
          className="fixed inset-0 z-35 flex h-dvh flex-col bg-white sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(40rem,calc(100dvh-3rem))] sm:w-104 sm:overflow-hidden sm:rounded-xl sm:border sm:border-navy-200 sm:shadow-lift"
        >
          <header className="flex items-center gap-3 bg-navy-900 py-3 pr-2 pl-4 text-white">
            <span className="rounded-lg bg-white/12 p-2 text-accent"><Bot size={20} aria-hidden="true" /></span>
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold">KI-Assistent</h2>
              <p className="text-xs text-navy-200">Erste Prüfschritte bei Mängeln</p>
            </div>
            {messages.length > 0 && <button type="button" onClick={clear} aria-label="Neuer Chat" title="Neuer Chat" className={ICON_BUTTON}><RotateCcw size={18} aria-hidden="true" /></button>}
            <button type="button" onClick={close} aria-label="Chat schließen" title="Schließen" className={ICON_BUTTON}><X size={20} aria-hidden="true" /></button>
          </header>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-navy-50 p-4">
            <p className="max-w-[90%] rounded-xl rounded-tl-sm border border-navy-100 bg-white px-4 py-3 text-sm leading-relaxed">Beschreiben Sie einen technischen Mangel. Ich nenne Ihnen erste Prüfschritte.</p>
            {messages.length === 0 && (
              <div className="flex flex-col items-start gap-2">
                {EXAMPLES.map((example) => (
                  <button key={example} type="button" onClick={() => send(example)} className="rounded-full border border-navy-200 bg-white px-4 py-2 text-left text-sm text-navy-700 transition-colors hover:border-chart-2 hover:bg-sky-50 pointer-coarse:min-h-11">{example}</button>
                ))}
              </div>
            )}
            <div role="log" aria-label="Chatverlauf" className="space-y-4">
              {messages.map((message, index) =>
                message.analysis ? (
                  <AnalysisResult key={index} analysis={message.analysis} />
                ) : (
                  <p key={index} ref={last} className="ml-auto scroll-mt-4 w-fit max-w-[85%] rounded-xl rounded-br-sm bg-chart-1 px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line text-white">{message.text}</p>
                ),
              )}
              {state.busy && <p className="flex items-center gap-2 text-sm text-navy-600"><LoaderCircle size={16} aria-hidden="true" className="animate-spin" />Antwort wird erstellt</p>}
            </div>
          </div>
          {state.error && <div className="border-t border-navy-100 bg-white px-3 pt-3"><Alert>{state.error}</Alert></div>}

          <form onSubmit={(event) => { event.preventDefault(); send(text); }} className="border-t border-navy-100 bg-white p-3">
            <div className="flex items-end gap-2">
              <textarea
                ref={input}
                rows={2}
                maxLength={room}
                value={text}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={sendOnEnter}
                aria-label="Nachricht"
                aria-describedby="assistant-privacy"
                placeholder={context ? 'Ihre Antwort auf die Rückfrage' : 'Mangel beschreiben'}
                className={`${CONTROL} resize-none border-navy-200`}
              />
              <button type="submit" disabled={state.busy || !text.trim()} aria-label="Senden" className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-chart-1 text-white transition-colors not-disabled:hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50">
                <SendHorizontal size={18} aria-hidden="true" />
              </button>
            </div>
            <p id="assistant-privacy" className="mt-2 text-xs leading-relaxed text-navy-600">Keine Personennamen eingeben: Der Text kann an Google Gemini gesendet werden. Bei unmittelbarer Gefahr gelten Ihre Notfallanweisungen.</p>
          </form>
        </section>
      )}
    </>
  );
}

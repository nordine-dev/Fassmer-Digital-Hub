// All dates are shown as TT.MM.JJJJ.
const DAY = { day: '2-digit', month: '2-digit', year: 'numeric' };
const day = new Intl.DateTimeFormat('de-DE', DAY);
const dayUtc = new Intl.DateTimeFormat('de-DE', { ...DAY, timeZone: 'UTC' });
const time = new Intl.DateTimeFormat('de-DE', { hour: '2-digit', minute: '2-digit' });
const shortMonth = new Intl.DateTimeFormat('de-DE', { month: 'short', timeZone: 'UTC' });
const longMonth = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** A moment in time, in the viewer's time zone. */
export const formatDate = (value) => day.format(new Date(value));
export const formatDateTime = (value) => `${formatDate(value)}, ${time.format(new Date(value))} Uhr`;
/** A calendar day without a time, stored as midnight UTC. */
export const formatDay = (value) => dayUtc.format(new Date(value));
/** "2026-12" as "Dez" or "Dezember 2026". */
export const formatMonth = (month, long = false) => (long ? longMonth : shortMonth).format(new Date(`${month}-01`));

/** Today in the viewer's time zone, as JJJJ-MM-TT for the API. */
export function todayIso() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

/** Turns TT.MM.JJJJ into JJJJ-MM-TT for the API, or returns '' if it is not a real date. */
export function parseDay(text) {
  const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(text.trim());
  if (!match) return '';
  const iso = `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`;
  const date = new Date(iso);
  // The round trip rejects days such as 31.02., which some engines would roll over.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso) ? iso : '';
}

export const plural = (count, singular, many) => `${count} ${count === 1 ? singular : many}`;

import { createRequire } from 'node:module';
import PDFDocument from 'pdfkit';
import { AppError } from '../utils/AppError.js';
import { BOAT_TYPE_LABELS, CATEGORY_LABELS, CHECK_LABELS, OUTCOME_LABELS, RESULT_LABELS, SEVERITY_LABELS } from '../utils/labels.js';
import { findLogo, getSettings } from './settingsService.js';

const require = createRequire(import.meta.url);
// Embedded, because the built-in PDF fonts lack letters such as "ł" or "ş".
const FONTS = { regular: require.resolve('dejavu-fonts-ttf/ttf/DejaVuSans.ttf'), bold: require.resolve('dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf') };
const NAVY = '#101e44';
const GREY = '#46557f';
const LINE = '#c3cfe3';
const RESULT_COLOURS = { OK: '#065f46', Problem: '#b91c1c', 'Not checked': GREY };
const MARGIN = 50;
const NOTICE = 'Dieses Protokoll gibt die erfassten Ergebnisse wieder. Es bestätigt nicht, dass das Boot sicher betrieben werden kann. Diese Entscheidung trifft ausschließlich qualifiziertes Fachpersonal.';

const day = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
const moment = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' });

/** Creates the PDF of a completed inspection, with the design from the settings. */
export async function createReport(inspection, now = new Date()) {
  if (inspection.status !== 'Completed') throw new AppError(409, 'Ein Prüfbericht ist erst nach Abschluss der Prüfung verfügbar');
  const settings = await getSettings();
  const logo = settings.report.showLogo ? await findLogo() : null;
  return renderReport(inspection, settings, logo, now);
}

/** Draws the report. Needs no database, so tests can call it directly. */
export function renderReport(inspection, { company, report }, logo, now) {
  const doc = new PDFDocument({ size: 'A4', margins: { top: MARGIN, left: MARGIN, right: MARGIN, bottom: 80 }, bufferPages: true, lang: 'de-DE', info: { Title: `${report.title}: ${inspection.boatSnapshot.name}`, Author: company.name || 'Bootsprüfung' } });
  const done = new Promise((resolve, reject) => {
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk)).on('end', () => resolve(Buffer.concat(chunks))).on('error', reject);
  });
  doc.registerFont('regular', FONTS.regular).registerFont('bold', FONTS.bold);
  const width = doc.page.width - 2 * MARGIN;
  const bottom = () => doc.page.height - doc.page.margins.bottom;
  const write = (text, { font = 'regular', size = 9, colour = NAVY, x = MARGIN, ...options } = {}) =>
    doc.font(font).fontSize(size).fillColor(colour).text(text, x, options.y ?? doc.y, { width, ...options });
  const need = (height) => {
    if (doc.y + height > bottom()) doc.addPage();
  };
  const heading = (text) => {
    need(60);
    doc.moveDown(1);
    write(text, { font: 'bold', size: 11 });
    doc.moveDown(0.4);
  };

  // Letterhead
  const contact = [company.street, [company.postalCode, company.city].filter(Boolean).join(' '), company.country, company.phone, company.email, company.website].filter(Boolean);
  if (logo) doc.image(logo.data, MARGIN, MARGIN, { fit: [170, 50] });
  else if (company.name) write(company.name, { font: 'bold', size: 13, width: width / 2, y: MARGIN });
  const leftEnd = logo ? MARGIN + 50 : doc.y;
  doc.y = MARGIN;
  const right = { x: MARGIN + width / 2, width: width / 2, align: 'right', size: 8, colour: GREY };
  if (logo && company.name) write(company.name, { ...right, font: 'bold' });
  if (contact.length > 0) write(contact.join('\n'), right);
  doc.y = Math.max(leftEnd, doc.y) + 14;
  doc.moveTo(MARGIN, doc.y).lineTo(MARGIN + width, doc.y).lineWidth(2).strokeColor('#5bc5f1').stroke();
  doc.y += 16;

  write(report.title, { font: 'bold', size: 18 });
  write(`Ergebnis: ${OUTCOME_LABELS[inspection.outcome]}`, { font: 'bold', size: 10, colour: inspection.outcome === 'No problems reported' ? RESULT_COLOURS.OK : RESULT_COLOURS.Problem });

  // Details in two columns
  const { boatSnapshot: boat, counts } = inspection;
  heading('Angaben zur Prüfung');
  const details = [
    ['Boot', boat.name], ['Kennnummer', boat.identificationNumber],
    ['Typ', BOAT_TYPE_LABELS[boat.type] ?? boat.type], ['Hersteller, Baujahr', `${boat.manufacturer}, ${boat.yearOfManufacture}`],
    ['Prüfer/-in', inspection.inspectorName], ['Prüfdatum', day.format(inspection.inspectionDate)],
    ['Abgeschlossen am', `${moment.format(inspection.completedAt)} Uhr`], ['Prüfpunkte', `${counts.ok} in Ordnung, ${counts.problem} mit Mangel, ${counts.notChecked} nicht geprüft`],
  ];
  for (let i = 0; i < details.length; i += 2) {
    need(30);
    const top = doc.y;
    const ends = details.slice(i, i + 2).map(([term, value], column) => {
      const place = { x: MARGIN + (column * width) / 2, width: width / 2 - 12 };
      write(term, { ...place, size: 7.5, colour: GREY, y: top });
      write(value, place);
      return doc.y;
    });
    doc.y = Math.max(...ends) + 5;
  }

  // Checklist, grouped as in the application
  for (const category of new Set(inspection.checklist.map((item) => item.category))) {
    heading(CATEGORY_LABELS[category] ?? category);
    for (const item of inspection.checklist.filter((entry) => entry.category === category)) {
      need(28);
      const top = doc.y;
      write(RESULT_LABELS[item.result], { font: 'bold', x: MARGIN + width - 110, width: 110, align: 'right', colour: RESULT_COLOURS[item.result], y: top });
      write(CHECK_LABELS[item.label] ?? item.label, { width: width - 120, y: top });
      if (item.result === 'Problem') write(`Schweregrad ${SEVERITY_LABELS[item.severity]}: ${item.problemDescription}`, { size: 8, colour: RESULT_COLOURS.Problem });
      if (item.notes) write(`Bemerkung: ${item.notes}`, { size: 8, colour: GREY });
      doc.y += 4;
      doc.moveTo(MARGIN, doc.y).lineTo(MARGIN + width, doc.y).lineWidth(0.5).strokeColor(LINE).stroke();
      doc.y += 5;
    }
  }

  if (report.showNotes && inspection.generalNotes) {
    heading('Allgemeine Bemerkungen');
    write(inspection.generalNotes);
  }
  // Always part of the report: the settings cannot remove it.
  heading('Hinweis');
  write(NOTICE, { size: 8, colour: GREY });

  if (report.showSignature) {
    need(80);
    doc.y += 45;
    const top = doc.y;
    for (const [column, text] of ['Ort, Datum', 'Unterschrift Prüfer/-in'].entries()) {
      const x = MARGIN + (column * width) / 2;
      doc.moveTo(x, top).lineTo(x + width / 2 - 20, top).lineWidth(0.5).strokeColor(NAVY).stroke();
      write(text, { x, y: top + 4, size: 7.5, colour: GREY });
    }
  }

  // Page footers, once the number of pages is known
  const { count } = doc.bufferedPageRange();
  for (let page = 0; page < count; page += 1) {
    doc.switchToPage(page);
    doc.page.margins.bottom = 0; // otherwise writing here would add a page
    const y = doc.page.height - 58;
    const small = { size: 7, colour: GREY, height: 30 };
    if (report.footer) write(report.footer, { ...small, y, width: width - 170, ellipsis: true });
    write(`Erstellt am ${moment.format(now)} Uhr\nSeite ${page + 1} von ${count}`, { ...small, y, x: MARGIN + width - 160, width: 160, align: 'right' });
  }
  doc.end();
  return done;
}

import zlib from 'node:zlib';
import mongoose from 'mongoose';
import { describe, expect, it } from 'vitest';
import { createChecklist } from '../src/config/checklistTemplate.js';
import { Inspection } from '../src/models/Inspection.js';
import { Setting } from '../src/models/Setting.js';
import { createReport, renderReport } from '../src/services/reportService.js';
import { readLogo } from '../src/utils/logoFile.js';
import { createPng } from './helpers/png.js';

const inspection = (overrides) =>
  new Inspection({
    boat: new mongoose.Types.ObjectId(),
    boatSnapshot: { name: 'Seeadler', identificationNumber: 'T-001', type: 'Tender', manufacturer: 'Example', yearOfManufacture: 2020 },
    inspector: new mongoose.Types.ObjectId(),
    inspectorName: 'Łukasz Müller',
    status: 'Completed',
    completedAt: new Date(),
    checklist: createChecklist().map((item) => ({ ...item, result: 'OK' })),
    ...overrides,
  });
const pages = (pdf) => Number(/\/Type \/Pages\s*\/Count (\d+)/.exec(pdf.toString('latin1'))?.[1]);

describe('PDF report', () => {
  it('is a PDF with all options and a logo', async () => {
    const settings = new Setting({ company: { name: 'Testwerft', city: 'Berne' }, report: { footer: 'Vertraulich' } });
    const pdf = await renderReport(inspection(), settings, readLogo(createPng().toString('base64')), new Date());
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pages(pdf)).toBeLessThanOrEqual(2);
  });

  it('breaks very long texts across pages without empty ones', async () => {
    const checklist = createChecklist().map((item) => ({ ...item, result: 'Problem', severity: 'High', problemDescription: 'Lang '.repeat(390) }));
    const count = pages(await renderReport(inspection({ checklist, generalNotes: 'Text '.repeat(990) }), new Setting(), null, new Date()));
    expect(count).toBeGreaterThan(3);
    expect(count).toBeLessThan(16);
  });

  it('is refused for unfinished inspections', async () => {
    await expect(createReport(inspection({ status: 'In progress' }))).rejects.toMatchObject({ status: 409 });
  });
});

describe('logo files', () => {
  const read = (file) => () => readLogo(file.toString('base64'));
  it('accepts real pictures only', () => {
    expect(readLogo(createPng().toString('base64')).contentType).toBe('image/png');
    const damaged = [
      Buffer.from('<svg onload="alert(1)"/>'),
      createPng({ pixels: Buffer.from('broken') }),
      createPng({ pixels: zlib.deflateSync(Buffer.alloc(3)) }),
      createPng({ pixels: zlib.deflateSync(Buffer.alloc(68, 9)) }), // unknown filter type
      createPng({ pixels: zlib.deflateSync(Buffer.alloc(5_000_000)) }), // unpacks to far more than declared
      createPng().subarray(0, 40),
      Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
    ];
    for (const file of damaged) expect(read(file)).toThrow(/PNG- oder JPEG/);
    expect(read(Buffer.alloc(301 * 1024))).toThrow(/300 KB/);
  });
});

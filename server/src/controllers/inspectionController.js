import { createReport } from '../services/reportService.js';
import * as inspections from '../services/inspectionService.js';

export const list = async (req, res) => res.json(await inspections.listInspections(req.valid.query, req.user));

export const get = async (req, res) => res.json({ inspection: await inspections.getInspection(req.valid.params.id, req.user) });

export const report = async (req, res) => {
  const inspection = await inspections.getInspection(req.valid.params.id, req.user);
  const pdf = await createReport(inspection);
  const name = `Pruefbericht-${inspection.boatSnapshot.identificationNumber}-${inspection.inspectionDate.toISOString().slice(0, 10)}.pdf`;
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${name}"`, 'Cache-Control': 'no-store' }).send(pdf);
};

export const start = async (req, res) =>
  res.status(201).json({ inspection: await inspections.startInspection(req.valid.body, req.user) });

export const save = async (req, res) =>
  res.json({ inspection: await inspections.saveProgress(req.valid.params.id, req.valid.body, req.user) });

export const complete = async (req, res) =>
  res.json({ inspection: await inspections.completeInspection(req.valid.params.id, req.user) });

export const discard = async (req, res) => {
  await inspections.discardInspection(req.valid.params.id, req.user);
  res.status(204).end();
};

export const removeCompleted = async (req, res) => {
  await inspections.deleteCompletedInspection(req.valid.params.id, req.user);
  res.status(204).end();
};

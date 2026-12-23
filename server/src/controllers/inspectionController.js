import * as inspections from '../services/inspectionService.js';

export const list = async (req, res) => res.json(await inspections.listInspections(req.valid.query));

export const get = async (req, res) => res.json({ inspection: await inspections.getInspection(req.valid.params.id) });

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

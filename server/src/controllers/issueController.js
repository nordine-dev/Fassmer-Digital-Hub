import { DISCLAIMER } from '../services/ai/index.js';
import * as issues from '../services/issueService.js';

// The disclaimer travels with every problem, because it may contain a stored suggestion.
const send = (res, issue, extra) => res.json({ issue, aiDisclaimer: DISCLAIMER, ...extra });

export const list = async (req, res) => res.json(await issues.listIssues(req.valid.query, req.user));
export const get = async (req, res) => send(res, await issues.getIssue(req.valid.params.id, req.user));
export const assign = async (req, res) => send(res, await issues.assignIssue(req.valid.params.id, req.valid.body.technicianId, req.user));
export const begin = async (req, res) => send(res, await issues.startRepair(req.valid.params.id, req.valid.body.notes, req.user));
export const note = async (req, res) => send(res, await issues.addNote(req.valid.params.id, req.valid.body.notes, req.user));
export const resolve = async (req, res) => send(res, await issues.resolveIssue(req.valid.params.id, req.valid.body.notes, req.user));
export const reopen = async (req, res) => send(res, await issues.reopenIssue(req.valid.params.id, req.valid.body.notes, req.user));
export const remove = async (req, res) => {
  await issues.deleteIssue(req.valid.params.id, req.user);
  res.status(204).end();
};

export const suggest = (ai) => async (req, res) => {
  const { issue, analysis } = await issues.suggestForIssue(req.valid.params.id, req.user, ai);
  send(res, issue, { analysis });
};

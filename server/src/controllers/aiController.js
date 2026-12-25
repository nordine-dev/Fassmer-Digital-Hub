import { summarizeOpenIssues } from '../services/issueService.js';

export const analyze = (ai) => async (req, res) => res.json({ analysis: await ai.analyze(req.valid.body) });
export const summary = (ai) => async (req, res) => res.json(await summarizeOpenIssues(req.valid.query, req.user, ai));

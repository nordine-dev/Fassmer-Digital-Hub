import * as boats from '../services/boatService.js';

export const list = async (req, res) => res.json(await boats.listBoats(req.valid.query, req.user));

export const get = async (req, res) => res.json({ boat: await boats.getBoat(req.valid.params.id, req.user) });

export const create = async (req, res) => res.status(201).json({ boat: await boats.createBoat(req.valid.body, req.user) });

export const update = async (req, res) => res.json({ boat: await boats.updateBoat(req.valid.params.id, req.valid.body, req.user) });

export const assign = async (req, res) => res.json({ boat: await boats.assignInspectors(req.valid.params.id, req.valid.body.inspectorIds, req.user) });

export const remove = async (req, res) => {
  await boats.deleteBoat(req.valid.params.id, req.user);
  res.status(204).end();
};

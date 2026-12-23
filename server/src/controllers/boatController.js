import * as boats from '../services/boatService.js';

export const list = async (req, res) => res.json(await boats.listBoats(req.valid.query));

export const get = async (req, res) => res.json({ boat: await boats.getBoat(req.valid.params.id) });

export const create = async (req, res) => res.status(201).json({ boat: await boats.createBoat(req.valid.body, req.user) });

export const update = async (req, res) => res.json({ boat: await boats.updateBoat(req.valid.params.id, req.valid.body) });

export const remove = async (req, res) => {
  await boats.deleteBoat(req.valid.params.id);
  res.status(204).end();
};

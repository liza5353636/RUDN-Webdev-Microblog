import type { RequestHandler } from 'express';
import * as users from '../services/users.service.ts';
import { validatedId } from '../middleware/validation.ts';
import type { UserInput } from '../types/domain.ts';

export const list: RequestHandler = async (_req, res) => {
  const result = await users.list();

  res.json(result);
};

export const get: RequestHandler = async (_req, res) => {
  const id = validatedId(res);
  const user = await users.get(id);

  res.json(user);
};

export const create: RequestHandler = async (req, res) => {
  const data = req.body as UserInput;
  const user = await users.create(data);

  res.status(201).json(user);
};

export const update: RequestHandler = async (req, res) => {
  const id = validatedId(res);
  const data = req.body as Partial<UserInput>;
  const user = await users.update(id, data);

  res.json(user);
};

export const remove: RequestHandler = async (_req, res) => {
  const id = validatedId(res);
  await users.remove(id);

  res.status(204).end();
};

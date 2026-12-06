import type { RequestHandler } from 'express';
import * as comments from '../services/comments.service.ts';
import { validatedId } from '../middleware/validation.ts';
import type { CommentInput } from '../types/domain.ts';

export const list: RequestHandler = async (_req, res) => {
  const postId = validatedId(res);
  const result = await comments.list(postId);

  res.json(result);
};

export const create: RequestHandler = async (req, res) => {
  const postId = validatedId(res);
  const data = req.body as CommentInput;
  const comment = await comments.create(postId, data);

  res.status(201).json(comment);
};

export const update: RequestHandler = async (req, res) => {
  const id = validatedId(res);
  const data = req.body as {
    body: string;
  };
  const comment = await comments.update(id, data.body);

  res.json(comment);
};

export const remove: RequestHandler = async (_req, res) => {
  const id = validatedId(res);
  await comments.remove(id);

  res.status(204).end();
};

import type { RequestHandler } from 'express';
import * as posts from '../services/posts.service.ts';
import { numericString, validatedId } from '../middleware/validation.ts';
import type { FeedFilters, PostInput, PostUpdate } from '../types/domain.ts';
import { DomainError } from '../types/errors.ts';

function scalar(value: unknown): string {
  if (typeof value !== 'string') {
    throw new DomainError('invalid', 'Invalid query parameter');
  }

  return value;
}

export const list: RequestHandler = async (req, res) => {
  const query = req.query;
  const authorId = query.authorId === undefined ? undefined : numericString(scalar(query.authorId));
  const q = query.q === undefined ? undefined : scalar(query.q).trim();
  const sort = query.sort === undefined ? 'new' : scalar(query.sort);

  if (sort !== 'new' && sort !== 'old' && sort !== 'title') {
    throw new DomainError('invalid', 'Invalid sort');
  }

  const limit = query.limit === undefined ? 10 : numericString(scalar(query.limit));

  if (limit > 50) {
    throw new DomainError('invalid', 'Invalid limit');
  }

  const page = query.page === undefined ? 1 : numericString(scalar(query.page));
  const offset = (page - 1) * limit;
  const filters: FeedFilters = {
    authorId,
    q,
    sort,
    limit,
    offset
  };

  if (offset > 2147483647) {
    res.json([]);
    return;
  }

  const result = await posts.list(filters);

  res.json(result);
};

export const get: RequestHandler = async (_req, res) => {
  const id = validatedId(res);
  const post = await posts.get(id);

  res.json(post);
};

export const create: RequestHandler = async (req, res) => {
  const data = req.body as PostInput;
  const post = await posts.create(data);

  res.status(201).json(post);
};

export const update: RequestHandler = async (req, res) => {
  const id = validatedId(res);
  const data = req.body as PostUpdate;
  const post = await posts.update(id, data);

  res.json(post);
};

export const remove: RequestHandler = async (_req, res) => {
  const id = validatedId(res);
  await posts.remove(id);

  res.status(204).end();
};

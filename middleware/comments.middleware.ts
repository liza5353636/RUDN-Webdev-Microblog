import type { RequestHandler } from 'express';
import { boundedString, objectBody, positiveNumber } from './validation.ts';
import type { CommentInput } from '../types/domain.ts';

export const validateCommentCreate: RequestHandler = (req, _res, next) => {
  try {
    const body = objectBody(req.body);
    req.body = {
      body: boundedString(body.body, 'Body', 1000),
      authorId: positiveNumber(body.authorId)
    } satisfies CommentInput;

    next();
  } catch (error) {
    next(error);
  }
};

export const validateCommentUpdate: RequestHandler = (req, _res, next) => {
  try {
    const body = objectBody(req.body);
    req.body = { body: boundedString(body.body, 'Body', 1000) };
    next();
  } catch (error) {
    next(error);
  }
};

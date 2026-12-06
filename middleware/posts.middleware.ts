import type { RequestHandler } from 'express';
import { boundedString, objectBody, positiveNumber, writable } from './validation.ts';
import type { PostInput, PostUpdate } from '../types/domain.ts';

function createPostData(value: unknown): PostInput {
  const body = objectBody(value);

  return {
    title: boundedString(body.title, 'Title', 100),
    body: boundedString(body.body, 'Body', 5000),
    authorId: positiveNumber(body.authorId)
  };
}
function updatePostData(value: unknown): PostUpdate {
  const body = objectBody(value);
  writable(body, ['title', 'body']);

  const data: PostUpdate = {};

  if (Object.hasOwn(body, 'title')) {
    data.title = boundedString(body.title, 'Title', 100);
  }

  if (Object.hasOwn(body, 'body')) {
    data.body = boundedString(body.body, 'Body', 5000);
  }

  return data;
}

export const validatePostCreate: RequestHandler = (req, _res, next) => {
  try {
    req.body = createPostData(req.body);

    next();
  } catch (error) {
    next(error);
  }
};

export const validatePostUpdate: RequestHandler = (req, _res, next) => {
  try {
    req.body = updatePostData(req.body);

    next();
  } catch (error) {
    next(error);
  }
};

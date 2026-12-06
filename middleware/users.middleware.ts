import type { RequestHandler } from 'express';
import { email, objectBody, boundedString, writable } from './validation.ts';
import type { UserInput } from '../types/domain.ts';

function createUserData(value: unknown): UserInput {
  const body = objectBody(value);

  return {
    email: email(body.email),
    displayName: boundedString(body.displayName, 'Display name', 50)
  };
}

function updateUserData(value: unknown): Partial<UserInput> {
  const body = objectBody(value);
  writable(body, ['email', 'displayName']);

  const data: Partial<UserInput> = {};

  if (Object.hasOwn(body, 'email')) {
    data.email = email(body.email);
  }

  if (Object.hasOwn(body, 'displayName')) {
    data.displayName = boundedString(body.displayName, 'Display name', 50);
  }

  return data;
}

export const validateUserCreate: RequestHandler = (req, _res, next) => {
  try {
    req.body = createUserData(req.body);

    next();
  } catch (error) {
    next(error);
  }
};

export const validateUserUpdate: RequestHandler = (req, _res, next) => {
  try {
    req.body = updateUserData(req.body);

    next();
  } catch (error) {
    next(error);
  }
};

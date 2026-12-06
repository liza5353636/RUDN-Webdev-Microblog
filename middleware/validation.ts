import type { RequestHandler, Response } from 'express';
import { DomainError } from '../types/errors.ts';

export function positiveNumber(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) {
    throw new DomainError('invalid', 'Expected a positive integer');
  }

  return value;
}

export function numericString(value: unknown): number {
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
    throw new DomainError('invalid', 'Expected a positive integer');
  }

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed)) {
    throw new DomainError('invalid', 'Integer is too large');
  }

  return parsed;
}

export function objectBody(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new DomainError('invalid', 'Expected a JSON object');
  }

  return value as Record<string, unknown>;
}

export function boundedString(value: unknown, name: string, maximum: number): string {
  if (typeof value !== 'string') {
    throw new DomainError('invalid', `${name} must be a string`);
  }

  const trimmed = value.trim();

  if (trimmed.length < 1 || trimmed.length > maximum) {
    throw new DomainError('invalid', `${name} must have 1–${maximum} characters`);
  }

  return trimmed;
}

export function email(value: unknown): string {
  if (typeof value !== 'string') {
    throw new DomainError('invalid', 'Email must be a string');
  }

  const trimmed = value.trim();

  if (!/^[^\s@]+@[^\s@]+$/.test(trimmed)) {
    throw new DomainError('invalid', 'Invalid email');
  }

  return trimmed;
}

export function writable(body: Record<string, unknown>, fields: string[]): void {
  if (!fields.some(field => Object.hasOwn(body, field))) {
    throw new DomainError('invalid', 'No writable fields supplied');
  }
}

export const validateId: RequestHandler = (req, res, next) => {
  try {
    res.locals.pathId = numericString(req.params.id ?? req.params.postId);

    next();
  } catch (error) {
    next(error);
  }
};

export function validatedId(res: Response): number {
  const id: unknown = res.locals.pathId;

  if (typeof id !== 'number') {
    throw new Error('Path ID validation missing');
  }

  return id;
}

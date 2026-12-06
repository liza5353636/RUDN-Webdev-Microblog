import type { ErrorRequestHandler, RequestHandler } from 'express';
import { DomainError } from '../types/errors.ts';

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: 'Route not found' });
};

export const errors: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof DomainError) {
    let status = 400;
    if (error.kind === 'missing') {
      status = 404;
    } else if (error.kind === 'conflict') {
      status = 409;
    }

    res.status(status).json({ error: error.message });
    return;
  }

  if (error instanceof URIError) {
    res.status(400).json({ error: 'Malformed URL parameter' });
    return;
  }

  if (error instanceof SyntaxError && 'body' in error) {
    res.status(400).json({ error: 'Malformed JSON' });
    return;
  }

  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
};

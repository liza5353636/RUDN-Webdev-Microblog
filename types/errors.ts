export class DomainError extends Error {
  readonly kind: 'missing' | 'author' | 'conflict' | 'invalid';

  constructor(kind: 'missing' | 'author' | 'conflict' | 'invalid', message: string) {
    super(message);
    this.kind = kind;
  }
}

export function isPgError(error: unknown, code: string): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === code;
}

import * as users from '../repositories/users.repository.ts';
import type { UserInput } from '../types/domain.ts';
import { DomainError, isPgError } from '../types/errors.ts';
import { databaseId } from '../types/ids.ts';

export const list = users.listUsers;

export async function get(id: number) {
  const user = databaseId(id) ? await users.getUser(id) : null;

  if (!user) {
    throw new DomainError('missing', 'User not found');
  }

  return user;
}

export async function create(input: UserInput) {
  try {
    return await users.createUser(input);
  } catch (error) {
    if (isPgError(error, '23505')) {
      throw new DomainError('conflict', 'Email already exists');
    }

    throw error;
  }
}

export async function update(id: number, input: Partial<UserInput>) {
  await get(id);

  try {
    const user = await users.updateUser(id, input);

    if (!user) {
      throw new DomainError('missing', 'User not found');
    }

    return user;
  } catch (error) {
    if (isPgError(error, '23505')) {
      throw new DomainError('conflict', 'Email already exists');
    }

    throw error;
  }
}

export async function remove(id: number) {
  if (!databaseId(id)) {
    throw new DomainError('missing', 'User not found');
  }

  const deleted = await users.deleteUser(id);

  if (!deleted) {
    throw new DomainError('missing', 'User not found');
  }
}

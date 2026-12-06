import * as posts from '../repositories/posts.repository.ts';
import { getUser } from '../repositories/users.repository.ts';
import type { FeedFilters, PostInput, PostUpdate } from '../types/domain.ts';
import { DomainError, isPgError } from '../types/errors.ts';
import { databaseId } from '../types/ids.ts';

export async function list(filters: FeedFilters) {
  if (filters.authorId !== undefined && !databaseId(filters.authorId)) {
    return [];
  }

  return posts.listPosts(filters);
}
export async function get(id: number) {
  const post = databaseId(id) ? await posts.getPost(id) : null;

  if (!post) {
    throw new DomainError('missing', 'Post not found');
  }

  return post;
}
export async function create(input: PostInput) {
  if (!databaseId(input.authorId) || !await getUser(input.authorId)) {
    throw new DomainError('author', 'Author not found');
  }

  try {
    return await posts.createPost(input);
  } catch (error) {
    if (isPgError(error, '23503')) {
      throw new DomainError('author', 'Author not found');
    }

    throw error;
  }
}
export async function update(id: number, input: PostUpdate) {
  await get(id);

  const post = await posts.updatePost(id, input);

  if (!post) {
    throw new DomainError('missing', 'Post not found');
  }

  return post;
}
export async function remove(id: number) {
  if (!databaseId(id)) {
    throw new DomainError('missing', 'Post not found');
  }

  const deleted = await posts.deletePost(id);

  if (!deleted) {
    throw new DomainError('missing', 'Post not found');
  }
}

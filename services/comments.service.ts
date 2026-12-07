import * as comments from '../repositories/comments.repository.ts';
import { getUser } from '../repositories/users.repository.ts';
import { getPost } from '../repositories/posts.repository.ts';
import type { CommentInput } from '../types/domain.ts';
import { DomainError, isPgError } from '../types/errors.ts';
import { databaseId } from '../types/ids.ts';

async function checkPost(id: number) {
  if (!databaseId(id) || !await getPost(id)) {
    throw new DomainError('missing', 'Post not found');
  }
}

export async function list(postId: number) {
  await checkPost(postId);

  return comments.listComments(postId);
}

export async function create(postId: number, input: CommentInput) {
  await checkPost(postId);

  if (!databaseId(input.authorId) || !await getUser(input.authorId)) {
    throw new DomainError('author', 'Author not found');
  }

  try {
    return await comments.createComment(postId, input);
  } catch (error) {
    if (isPgError(error, '23503')) {
      await checkPost(postId);

      throw new DomainError('author', 'Author not found');
    }

    throw error;
  }
}

export async function update(id: number, body: string) {
  if (!databaseId(id)) {
    throw new DomainError('missing', 'Comment not found');
  }

  const comment = await comments.updateComment(id, body);

  if (!comment) {
    throw new DomainError('missing', 'Comment not found');
  }

  return comment;
}

export async function remove(id: number) {
  if (!databaseId(id)) {
    throw new DomainError('missing', 'Comment not found');
  }

  const deleted = await comments.deleteComment(id);

  if (!deleted) {
    throw new DomainError('missing', 'Comment not found');
  }
}

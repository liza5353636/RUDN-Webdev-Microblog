import { pool } from '../db/pool.ts';
import type { FeedFilters, Post, PostInput, PostUpdate } from '../types/domain.ts';

type PostRow = {
  id: number;
  title: string;
  body: string;
  author_id: number;
  display_name: string;
  comments_count: number;
  created_at: Date;
};

type IdRow = {
  id: number;
};

const projection = `
  SELECT p.id, p.title, p.body, p.author_id, u.display_name,
    COUNT(c.id)::integer AS comments_count, p.created_at
  FROM posts p
  JOIN users u ON u.id = p.author_id
  LEFT JOIN comments c ON c.post_id = p.id
`;

const grouping = 'GROUP BY p.id, u.id';

function mapPost(row: PostRow): Post {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    author: {
      id: row.author_id,
      displayName: row.display_name
    },
    commentsCount: row.comments_count,
    createdAt: row.created_at.toISOString()
  };
}

export async function listPosts(filters: FeedFilters): Promise<Post[]> {
  const where: string[] = [];
  const values: (string | number)[] = [];

  if (filters.authorId !== undefined) {
    values.push(filters.authorId);
    where.push(`p.author_id = $${values.length}`);
  }

  if (filters.q) {
    values.push(filters.q);
    where.push(`STRPOS(LOWER(p.title), LOWER($${values.length})) > 0`);
  }

  let order = 'p.created_at DESC, p.id DESC';

  if (filters.sort === 'old') {
    order = 'p.created_at ASC, p.id ASC';
  } else if (filters.sort === 'title') {
    order = 'p.title ASC, p.id ASC';
  }

  const whereSql = where.length > 0
    ? `WHERE ${where.join(' AND ')}`
    : '';

  values.push(filters.limit, filters.offset);

  const sql = `
    ${projection}
    ${whereSql}
    ${grouping}
    ORDER BY ${order}
    LIMIT $${values.length - 1}
    OFFSET $${values.length}
  `;
  const result = await pool.query<PostRow>(sql, values);

  return result.rows.map(mapPost);
}

export async function getPost(id: number): Promise<Post | null> {
  const sql = `
    ${projection}
    WHERE p.id = $1
    ${grouping}
  `;
  const result = await pool.query<PostRow>(sql, [id]);

  return result.rows[0] ? mapPost(result.rows[0]) : null;
}

export async function createPost(input: PostInput): Promise<Post> {
  const result = await pool.query<IdRow>(
    'INSERT INTO posts (title, body, author_id) VALUES ($1, $2, $3) RETURNING id',
    [input.title, input.body, input.authorId]
  );
  const post = await getPost(result.rows[0].id);

  if (!post) {
    throw new Error('Inserted post not found');
  }

  return post;
}

export async function updatePost(id: number, input: PostUpdate): Promise<Post | null> {
  const fields: string[] = [];
  const values: (string | number)[] = [];

  if (input.title !== undefined) {
    values.push(input.title);
    fields.push(`title = $${values.length}`);
  }

  if (input.body !== undefined) {
    values.push(input.body);
    fields.push(`body = $${values.length}`);
  }

  values.push(id);

  const sql = `UPDATE posts SET ${fields.join(', ')} WHERE id = $${values.length} RETURNING id`;
  const result = await pool.query<IdRow>(sql, values);

  return result.rows[0] ? getPost(result.rows[0].id) : null;
}

export async function deletePost(id: number): Promise<boolean> {
  const result = await pool.query('DELETE FROM posts WHERE id = $1', [id]);

  return result.rowCount !== 0;
}

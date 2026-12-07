import { pool } from '../db/pool.ts';
import type { Comment, CommentInput } from '../types/domain.ts';

type CommentRow = {
  id: number;
  post_id: number;
  body: string;
  author_id: number;
  display_name: string;
  created_at: Date;
};

type IdRow = {
  id: number;
};

const projection = `
  SELECT c.id, c.post_id, c.body, c.author_id, u.display_name, c.created_at
  FROM comments c
  JOIN users u ON u.id = c.author_id
`;

function mapComment(row: CommentRow): Comment {
  return {
    id: row.id,
    postId: row.post_id,
    body: row.body,
    author: {
      id: row.author_id,
      displayName: row.display_name
    },
    createdAt: row.created_at.toISOString()
  };
}

export async function listComments(postId: number): Promise<Comment[]> {
  const sql = `
    ${projection}
    WHERE c.post_id = $1
    ORDER BY c.created_at ASC, c.id ASC
  `;
  const result = await pool.query<CommentRow>(sql, [postId]);

  return result.rows.map(mapComment);
}

export async function getComment(id: number): Promise<Comment | null> {
  const result = await pool.query<CommentRow>(`${projection} WHERE c.id = $1`, [id]);

  return result.rows[0] ? mapComment(result.rows[0]) : null;
}

export async function createComment(postId: number, input: CommentInput): Promise<Comment> {
  const sql = `
    INSERT INTO comments (post_id, body, author_id)
    VALUES ($1, $2, $3)
    RETURNING id
  `;
  const result = await pool.query<IdRow>(
    sql,
    [postId, input.body, input.authorId]
  );
  const comment = await getComment(result.rows[0].id);

  if (!comment) {
    throw new Error('Inserted comment not found');
  }

  return comment;
}

export async function updateComment(id: number, body: string): Promise<Comment | null> {
  const result = await pool.query<IdRow>(
    'UPDATE comments SET body = $1 WHERE id = $2 RETURNING id',
    [body, id]
  );

  return result.rows[0] ? getComment(result.rows[0].id) : null;
}

export async function deleteComment(id: number): Promise<boolean> {
  const result = await pool.query('DELETE FROM comments WHERE id = $1', [id]);

  return result.rowCount !== 0;
}

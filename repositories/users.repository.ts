import { pool } from '../db/pool.ts';
import type { User, UserInput } from '../types/domain.ts';

type UserRow = {
  id: number;
  email: string;
  display_name: string;
  created_at: Date;
};

const columns = 'id, email, display_name, created_at';

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    createdAt: row.created_at.toISOString()
  };
}

export async function listUsers(): Promise<User[]> {
  const result = await pool.query<UserRow>(`SELECT ${columns} FROM users ORDER BY id ASC`);

  return result.rows.map(mapUser);
}

export async function getUser(id: number): Promise<User | null> {
  const result = await pool.query<UserRow>(`SELECT ${columns} FROM users WHERE id = $1`, [id]);

  return result.rows[0] ? mapUser(result.rows[0]) : null;
}

export async function createUser(input: UserInput): Promise<User> {
  const sql = `
    INSERT INTO users (email, display_name)
    VALUES ($1, $2)
    RETURNING ${columns}
  `;
  const result = await pool.query<UserRow>(sql, [input.email, input.displayName]);

  return mapUser(result.rows[0]);
}

export async function updateUser(id: number, input: Partial<UserInput>): Promise<User | null> {
  const fields: string[] = [];
  const values: (string | number)[] = [];

  if (input.email !== undefined) {
    values.push(input.email);
    fields.push(`email = $${values.length}`);
  }

  if (input.displayName !== undefined) {
    values.push(input.displayName);
    fields.push(`display_name = $${values.length}`);
  }

  values.push(id);

  const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = $${values.length} RETURNING ${columns}`;
  const result = await pool.query<UserRow>(sql, values);

  return result.rows[0] ? mapUser(result.rows[0]) : null;
}

export async function deleteUser(id: number): Promise<boolean> {
  const result = await pool.query('DELETE FROM users WHERE id = $1', [id]);

  return result.rowCount !== 0;
}

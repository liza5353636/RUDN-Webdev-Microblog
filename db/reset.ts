import { readFile } from 'node:fs/promises';
import { pool } from './pool.ts';

const client = await pool.connect();
try {
  const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  const seed = await readFile(new URL('./seed.sql', import.meta.url), 'utf8');

  await client.query('BEGIN');
  await client.query(schema);
  await client.query(seed);
  await client.query('COMMIT');

  console.log('Database reset complete');
} catch (error) {
  await client.query('ROLLBACK');

  console.error(error);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}

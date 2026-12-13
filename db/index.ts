import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';

const globalForDb = globalThis as unknown as { pool?: Pool };
export const pool = globalForDb.pool ?? new Pool({ connectionString: process.env.DATABASE_URL, max: 8, idleTimeoutMillis: 20_000, connectionTimeoutMillis: 10_000, ssl: { rejectUnauthorized: false } });
if (process.env.NODE_ENV !== 'production') globalForDb.pool = pool;
export const db = drizzle(pool, { schema });

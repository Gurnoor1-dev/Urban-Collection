import { sql } from 'drizzle-orm';
import { db } from '@/db';

export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  const result = await db.execute(sql`INSERT INTO rate_limits (key, window_start, hits)
    VALUES (${key}, now(), 1)
    ON CONFLICT (key) DO UPDATE SET
      hits = CASE WHEN rate_limits.window_start < now() - (${windowSeconds} * interval '1 second') THEN 1 ELSE rate_limits.hits + 1 END,
      window_start = CASE WHEN rate_limits.window_start < now() - (${windowSeconds} * interval '1 second') THEN now() ELSE rate_limits.window_start END
    RETURNING hits`);
  const hits = Number((result.rows[0] as { hits?: number } | undefined)?.hits ?? limit + 1);
  return { allowed: hits <= limit, remaining: Math.max(0, limit - hits) };
}

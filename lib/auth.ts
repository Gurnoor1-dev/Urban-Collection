import { createNeonAuth } from '@neon/auth/next/server';

/**
 * Create Neon Auth only when a request actually needs it.
 * Next.js evaluates route modules during build-time page-data collection;
 * eagerly creating the client there incorrectly requires runtime secrets
 * during the build.
 */
export function getAuth() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const cookieSecret = process.env.NEON_AUTH_COOKIE_SECRET;

  if (!baseUrl) {
    throw new Error('Missing required environment variable: NEON_AUTH_BASE_URL');
  }
  if (!cookieSecret) {
    throw new Error('Missing required environment variable: NEON_AUTH_COOKIE_SECRET');
  }

  return createNeonAuth({
    baseUrl,
    cookies: { secret: cookieSecret },
  });
}

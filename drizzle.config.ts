import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config();
import { defineConfig } from 'drizzle-kit';
export default defineConfig({ schema: './db/schema.ts', out: './drizzle', dialect: 'postgresql', dbCredentials: { url: process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL || '' }, strict: true, verbose: true });

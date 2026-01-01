import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';

// Singleton for Next.js hot reloading
const globalForDb = globalThis as unknown as {
    sqlite: Database.Database | undefined;
};

const sqlite = globalForDb.sqlite ?? new Database('sqlite.db');

if (process.env.NODE_ENV !== 'production') {
    globalForDb.sqlite = sqlite;
}

export const db = drizzle(sqlite);

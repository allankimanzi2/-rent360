import "server-only";
import { Pool } from "pg";

const globalForPg = globalThis as unknown as {
  rent360Pool?: Pool;
};

export function getPool(): Pool {
  if (globalForPg.rent360Pool) {
    return globalForPg.rent360Pool;
  }

  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured");
  }

  const pool = new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    statement_timeout: 10000,
  });

  pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL error:", error.message);
  });

  globalForPg.rent360Pool = pool;

  return pool;
}

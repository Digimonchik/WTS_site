import pg from "pg";

export type Db = pg.Pool;

export function createPool(connectionString: string, max = 10): Db {
  return new pg.Pool({
    connectionString,
    max,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });
}

export function isUniqueViolation(e: unknown): boolean {
  return (
    typeof e === "object" && e !== null && (e as { code?: string }).code === "23505"
  );
}

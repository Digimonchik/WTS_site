import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Db } from "./pool.js";

// И из src/db, и из dist/db папка migrations лежит на два уровня выше.
export const defaultMigrationsDir = fileURLToPath(
  new URL("../../migrations", import.meta.url),
);

// Произвольное число: защищает от одновременного запуска миграций двумя процессами
const LOCK_ID = 7_340_001;

/** Применяет по порядку все ещё не применённые *.sql из папки миграций. */
export async function migrate(
  pool: Db,
  dir: string = defaultMigrationsDir,
  log: (msg: string) => void = () => {},
): Promise<string[]> {
  const client = await pool.connect();
  const appliedNow: string[] = [];
  try {
    await client.query("select pg_advisory_lock($1)", [LOCK_ID]);
    await client.query(`
      create table if not exists schema_migrations (
        name       text primary key,
        applied_at timestamptz not null default now()
      )`);

    const { rows } = await client.query<{ name: string }>(
      "select name from schema_migrations",
    );
    const applied = new Set(rows.map((r) => r.name));

    const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
    for (const file of files) {
      if (applied.has(file)) continue;
      const sql = await readFile(join(dir, file), "utf8");
      await client.query("begin");
      try {
        await client.query(sql);
        await client.query("insert into schema_migrations (name) values ($1)", [
          file,
        ]);
        await client.query("commit");
      } catch (e) {
        await client.query("rollback");
        throw new Error(`Миграция ${file} не применена: ${(e as Error).message}`);
      }
      appliedNow.push(file);
      log(`миграция применена: ${file}`);
    }
  } finally {
    await client.query("select pg_advisory_unlock($1)", [LOCK_ID]).catch(() => {});
    client.release();
  }
  return appliedNow;
}

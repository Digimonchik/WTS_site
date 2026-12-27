import { createPool } from "./pool.js";
import { migrate } from "./migrate.js";
import { loadEnvFile } from "../lib/load-env.js";

loadEnvFile();
const url = process.env["DATABASE_URL"];
if (!url) {
  console.error("DATABASE_URL не задан");
  process.exit(1);
}

const pool = createPool(url);
try {
  const applied = await migrate(pool, undefined, console.log);
  console.log(
    applied.length ? `Применено миграций: ${applied.length}` : "Схема актуальна",
  );
} catch (e) {
  console.error((e as Error).message);
  process.exitCode = 1;
} finally {
  await pool.end();
}

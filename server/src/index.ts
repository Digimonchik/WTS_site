import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { migrate } from "./db/migrate.js";
import { createPool } from "./db/pool.js";
import { loadEnvFile } from "./lib/load-env.js";
import { createLogger } from "./logger.js";
import { createMailer } from "./modules/mail/mailer.js";

loadEnvFile();
const config = loadConfig();
const log = createLogger(config.logLevel);
const db = createPool(config.databaseUrl, config.dbPoolMax);

try {
  if (config.runMigrations) {
    const applied = await migrate(db, undefined, (m) => log.info(m));
    if (applied.length === 0) log.info("схема БД актуальна");
  }

  const mailer = createMailer(config.mail, log);
  const app = createApp({ config, db, mailer, log });

  const server = app.listen(config.port, () => {
    log.info(`сервер запущен на порту ${config.port}`);
  });

  const cleanup = setInterval(
    () => {
      db.query("delete from refresh_tokens where expires_at < now()").catch((err) =>
        log.error({ err }, "не удалось очистить просроченные сессии"),
      );
    },
    6 * 60 * 60 * 1000,
  );
  cleanup.unref();

  let shuttingDown = false;
  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    log.info(`${signal}: останавливаемся`);
    clearInterval(cleanup);
    server.close(() => {
      db.end().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
} catch (err) {
  log.fatal({ err }, "не удалось запустить сервер");
  await db.end().catch(() => {});
  process.exit(1);
}

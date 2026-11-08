import request from "supertest";
import { createApp } from "../src/app.js";
import { loadConfig, type Config } from "../src/config.js";
import { migrate } from "../src/db/migrate.js";
import { createPool, type Db } from "../src/db/pool.js";
import { createLogger } from "../src/logger.js";
import type { MailMessage, Mailer } from "../src/modules/mail/mailer.js";

export const TEST_DATABASE_URL =
  process.env["TEST_DATABASE_URL"] ?? "postgres://postgres@127.0.0.1:54329/wts_test";

export const baseEnv = {
  NODE_ENV: "test",
  DATABASE_URL: TEST_DATABASE_URL,
  JWT_ACCESS_SECRET: "test-secret-test-secret-test-secret-123456",
  BCRYPT_COST: "4",
  RATE_LIMIT_ENABLED: "false",
  LOG_LEVEL: "silent",
  SITE_URL: "https://site.test",
  MAIL_TO: "school@example.test",
};

/** Почтальон для тестов: запоминает письма, умеет «ломаться». */
export class TestMailer implements Mailer {
  sent: MailMessage[] = [];
  fail = false;
  async send(message: MailMessage) {
    if (this.fail) throw new Error("smtp down");
    this.sent.push(message);
  }
}

export interface TestContext {
  app: ReturnType<typeof createApp>;
  db: Db;
  config: Config;
  mailer: TestMailer;
  close(): Promise<void>;
}

/** Поднимает приложение на чистой тестовой БД со свежими миграциями. */
export async function createTestContext(
  env: Record<string, string> = {},
): Promise<TestContext> {
  const config = loadConfig({ ...baseEnv, ...env } as NodeJS.ProcessEnv);
  const db = createPool(config.databaseUrl);
  await db.query("drop schema public cascade");
  await db.query("create schema public");
  await migrate(db);

  const mailer = new TestMailer();
  const app = createApp({ config, db, mailer, log: createLogger("silent") });
  return { app, db, config, mailer, close: () => db.end() };
}

export async function resetData(db: Db) {
  await db.query(
    "truncate users, refresh_tokens, tests_done, certificates, content restart identity cascade",
  );
}

export const newUser = (over: Record<string, unknown> = {}) => ({
  login: "ivan_k",
  password: "correct-horse-1",
  firstName: "Іван",
  lastName: "Коваленко",
  patronymic: "Петрович",
  email: "ivan@example.test",
  ...over,
});

export interface RegisteredUser {
  id: string;
  accessToken: string;
  agent: ReturnType<typeof request.agent>;
  body: Record<string, any>;
}

/** Регистрирует пользователя и возвращает agent, у которого уже есть refresh-cookie. */
export async function registerUser(
  ctx: TestContext,
  over: Record<string, unknown> = {},
): Promise<RegisteredUser> {
  const agent = request.agent(ctx.app);
  const res = await agent.post("/server/registration").send(newUser(over));
  if (res.status !== 200) {
    throw new Error(`регистрация не удалась: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return { id: res.body.user.id, accessToken: res.body.accessToken, agent, body: res.body };
}

export async function makeAdmin(ctx: TestContext, userId: string) {
  await ctx.db.query("update users set role = 'admin' where id = $1", [userId]);
}

/** Регистрирует админа: роль в токене подтянется при следующем входе. */
export async function registerAdmin(ctx: TestContext, over: Record<string, unknown> = {}) {
  const user = await registerUser(ctx, { login: "admin_boss", email: "admin@example.test", ...over });
  await makeAdmin(ctx, user.id);
  const login = await request(ctx.app)
    .post("/server/login")
    .send({ login: over["login"] ?? "admin_boss", password: newUser().password });
  return { ...user, accessToken: login.body.accessToken as string };
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

export const certificate = (over: Record<string, unknown> = {}) => ({
  name: "Основи ресторанної справи",
  bearer: "Коваленко Іван",
  seria: "аб",
  number: "1234567",
  date: "2026-09-01",
  description: "Курс пройдено повністю",
  ...over,
});

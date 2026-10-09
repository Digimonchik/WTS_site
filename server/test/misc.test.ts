import { readdirSync } from "node:fs";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { loadConfig } from "../src/config.js";
import { defaultMigrationsDir, migrate } from "../src/db/migrate.js";
import { createPool } from "../src/db/pool.js";
import {
  baseEnv,
  createTestContext,
  newUser,
  registerAdmin,
  registerUser,
  resetData,
  TEST_DATABASE_URL,
  type TestContext,
} from "./helpers.js";

let ctx: TestContext;
beforeAll(async () => {
  ctx = await createTestContext();
});
afterAll(() => ctx.close());
beforeEach(async () => {
  await resetData(ctx.db);
  ctx.mailer.sent = [];
  ctx.mailer.fail = false;
});

describe("форма заявки POST /send-email", () => {
  const formData = {
    name: "Олена Шевчук",
    email: "olena@example.test",
    phone: "+380501112233",
    message: "Хочу на курс",
    courseName: "Основи ресторанної справи",
  };
  const send = (body: unknown) => request(ctx.app).post("/server/send-email").send(body as object);

  it("отправляет письмо на адрес из настроек, а не из запроса", async () => {
    const res = await send({ formData, to: "attacker@evil.test" });
    expect(res.status).toBe(200);
    expect(ctx.mailer.sent).toHaveLength(1);
    const mail = ctx.mailer.sent[0]!;
    expect(mail.to).toBe("school@example.test");
    expect(mail.replyTo).toBe("olena@example.test");
    expect(mail.subject).toBe("Реєстрація на курс: Основи ресторанної справи");
    expect(mail.text).toContain("+380501112233");
  });

  it("экранирует HTML из полей формы", async () => {
    await send({
      formData: { ...formData, name: "<script>alert(1)</script>", message: '"><img src=x onerror=1>' },
    });
    const html = ctx.mailer.sent[0]!.html;
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;script&gt;");
  });

  it("не даёт внедрить заголовки через название курса", async () => {
    await send({ formData: { ...formData, courseName: "Курс\r\nBcc: spam@evil.test" } });
    expect(ctx.mailer.sent[0]!.subject).not.toMatch(/[\r\n]/);
  });

  it("отвечает 502, если почта недоступна (а не зависает)", async () => {
    ctx.mailer.fail = true;
    const res = await send({ formData });
    expect(res.status).toBe(502);
    expect(res.body.message).toBeTruthy();
  });

  it.each([
    ["без formData", {}],
    ["плохая почта", { formData: { ...formData, email: "nope" } }],
    ["без имени", { formData: { ...formData, name: "" } }],
  ])("отклоняет: %s", async (_n, body) => {
    expect((await send(body)).status).toBe(400);
    expect(ctx.mailer.sent).toHaveLength(0);
  });

  it("ограничивает частоту отправки", async () => {
    const limited = await createTestContext({ RATE_LIMIT_ENABLED: "true" });
    try {
      let last = 0;
      for (let i = 0; i < 6; i++) {
        last = (await request(limited.app).post("/server/send-email").send({ formData })).status;
      }
      expect(last).toBe(429);
    } finally {
      await limited.close();
    }
  });
});

describe("служебное", () => {
  it("GET /health проверяет БД", async () => {
    const res = await request(ctx.app).get("/server/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("неизвестный маршрут — JSON 404", async () => {
    const res = await request(ctx.app).get("/server/nope");
    expect(res.status).toBe(404);
    expect(res.body.message).toBeTruthy();
  });

  it("битый JSON — 400, а не 500", async () => {
    const res = await request(ctx.app)
      .post("/server/login")
      .set("Content-Type", "application/json")
      .send("{not json");
    expect(res.status).toBe(400);
  });

  it("слишком большое тело — 413", async () => {
    const res = await request(ctx.app)
      .post("/server/login")
      .send({ login: "x", password: "y".repeat(200_000) });
    expect(res.status).toBe(413);
  });

  it("не раскрывает технологию сервера и ставит защитные заголовки", async () => {
    const res = await request(ctx.app).get("/server/health");
    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("не отдаёт внутренние детали ошибки БД клиенту", async () => {
    const broken = await createTestContext();
    await registerUser(broken);
    // имитируем недоступную БД: пул закрыт, любой запрос падает
    await broken.db.end();

    const res = await request(broken.app)
      .post("/server/login")
      .send({ login: "ivan_k", password: newUser().password });
    expect(res.status).toBe(500);
    expect(res.body.message).toBe("Внутрішня помилка сервера");
    expect(JSON.stringify(res.body)).not.toMatch(/pool|pg|relation|stack/i);
  });
});

describe("конфигурация", () => {
  it("отклоняет короткий JWT-секрет", () => {
    expect(() => loadConfig({ ...baseEnv, JWT_ACCESS_SECRET: "short" } as NodeJS.ProcessEnv)).toThrow(
      /JWT_ACCESS_SECRET/,
    );
  });

  it("требует DATABASE_URL", () => {
    const { DATABASE_URL: _omit, ...rest } = baseEnv;
    expect(() => loadConfig(rest as NodeJS.ProcessEnv)).toThrow(/DATABASE_URL/);
  });

  it("пустые значения из env_file считает незаданными", () => {
    const cfg = loadConfig({ ...baseEnv, SMTP_HOST: "", PORT: "" } as NodeJS.ProcessEnv);
    expect(cfg.mail.smtp).toBeNull();
    expect(cfg.port).toBe(5000);
  });

  it("при SMTP_HOST требует MAIL_FROM и MAIL_TO", () => {
    const { MAIL_TO: _omit, ...rest } = baseEnv;
    expect(() =>
      loadConfig({ ...rest, SMTP_HOST: "smtp.test" } as NodeJS.ProcessEnv),
    ).toThrow(/MAIL_FROM|MAIL_TO/);
  });

  it("Secure-cookie по умолчанию включены только в production", () => {
    expect(loadConfig(baseEnv as NodeJS.ProcessEnv).cookieSecure).toBe(false);
    expect(
      loadConfig({ ...baseEnv, NODE_ENV: "production" } as NodeJS.ProcessEnv).cookieSecure,
    ).toBe(true);
    expect(
      loadConfig({ ...baseEnv, NODE_ENV: "production", COOKIE_SECURE: "false" } as NodeJS.ProcessEnv)
        .cookieSecure,
    ).toBe(false);
  });
});

function listMigrationFiles() {
  return readdirSync(defaultMigrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
}

describe("миграции", () => {
  it("идемпотентны: повторный запуск ничего не применяет", async () => {
    const pool = createPool(TEST_DATABASE_URL);
    try {
      expect(await migrate(pool)).toEqual([]);
      const { rows } = await pool.query("select name from schema_migrations order by name");
      expect(rows.map((r) => r.name)).toEqual(listMigrationFiles());
    } finally {
      await pool.end();
    }
  });

  it("параллельный запуск двух процессов не ломает схему", async () => {
    const a = createPool(TEST_DATABASE_URL);
    const b = createPool(TEST_DATABASE_URL);
    try {
      await a.query("drop schema public cascade");
      await a.query("create schema public");
      await Promise.all([migrate(a), migrate(b)]);
      const { rows } = await a.query("select count(*)::int as n from schema_migrations");
      expect(rows[0].n).toBe(listMigrationFiles().length);
    } finally {
      await a.end();
      await b.end();
    }
  });
});

describe("схема БД", () => {
  it("не даёт отрицательный баланс на уровне БД", async () => {
    await expect(
      ctx.db.query(
        `insert into users (login, email, first_name, last_name, password_hash, balance)
         values ('neg_user', 'n@example.test', 'А', 'Б', 'x', -1)`,
      ),
    ).rejects.toThrow(/balance/);
  });

  it("удаление пользователя каскадно удаляет сессии и тесты", async () => {
    const admin = await registerAdmin(ctx);
    await ctx.db.query(
      "insert into tests_done (user_id, test_name, bearer) values ($1, 'T', 'B')",
      [admin.id],
    );
    await ctx.db.query("delete from users where id = $1", [admin.id]);
    const left = await ctx.db.query(
      "select (select count(*) from refresh_tokens)::int as s, (select count(*) from tests_done)::int as t",
    );
    expect(left.rows[0]).toEqual({ s: 0, t: 0 });
  });
});

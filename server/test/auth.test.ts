import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  baseEnv,
  bearer,
  createTestContext,
  newUser,
  registerUser,
  resetData,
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
});

describe("регистрация", () => {
  it("создаёт пользователя и отдаёт сессию в формате, который ждёт фронт", async () => {
    const res = await request(ctx.app).post("/server/registration").send(newUser());

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({ login: "ivan_k", id: expect.any(String) });
    expect(res.body.userInfo).toMatchObject({
      login: "ivan_k",
      firstName: "Іван",
      lastName: "Коваленко",
      patronymic: "Петрович",
      email: "ivan@example.test",
      role: "user",
    });
    expect(res.body.info).toMatchObject({ balance: 0, testsDone: [] });
    expect(typeof res.body.accessToken).toBe("string");
    // refresh-токен не должен попадать в тело ответа (его видел бы JS на странице)
    expect(JSON.stringify(res.body)).not.toContain("refreshToken");
    expect(JSON.stringify(res.body)).not.toContain("password");
  });

  it("ставит refresh в httpOnly cookie, ограниченную путём /server", async () => {
    const res = await request(ctx.app).post("/server/registration").send(newUser());
    const cookie = (res.headers["set-cookie"] as unknown as string[]).find((c) =>
      c.startsWith("wts_rt="),
    );
    expect(cookie).toBeDefined();
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Strict/i);
    expect(cookie).toMatch(/Path=\/server/i);
  });

  it("хранит bcrypt-хеш, а refresh-токен — только как sha256", async () => {
    const user = await registerUser(ctx);
    const { rows } = await ctx.db.query(
      "select password_hash from users where id = $1",
      [user.id],
    );
    expect(rows[0].password_hash).toMatch(/^\$2[aby]\$/);
    expect(rows[0].password_hash).not.toContain("correct-horse");

    const tokens = await ctx.db.query("select token_hash from refresh_tokens");
    expect(tokens.rows).toHaveLength(1);
    expect(tokens.rows[0].token_hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it.each([
    ["короткий логин", { login: "abc" }],
    ["короткий пароль", { password: "1234567" }],
    ["пароль длиннее 72 байт", { password: "я".repeat(40) }],
    ["некорректная почта", { email: "not-an-email" }],
    ["пустое имя", { firstName: "  " }],
  ])("отклоняет: %s", async (_name, over) => {
    const res = await request(ctx.app).post("/server/registration").send(newUser(over));
    expect(res.status).toBe(400);
    expect(res.body.message).toBeTruthy();
    expect(res.body.error).toBe(res.body.message);
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  it("не пускает дубль логина, регистр не важен", async () => {
    await registerUser(ctx);
    const res = await request(ctx.app)
      .post("/server/registration")
      .send(newUser({ login: "IVAN_K", email: "other@example.test" }));
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/логіном/);
  });

  it("не пускает дубль почты", async () => {
    await registerUser(ctx);
    const res = await request(ctx.app)
      .post("/server/registration")
      .send(newUser({ login: "another", email: "IVAN@example.test" }));
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/поштою/);
  });

  it("нормализует почту к нижнему регистру", async () => {
    const u = await registerUser(ctx, { email: "Ivan.K@Example.TEST" });
    expect(u.body.userInfo.email).toBe("ivan.k@example.test");
  });

  it("при SEND_ACTIVATION_EMAIL шлёт письмо со ссылкой и экранирует имя", async () => {
    const withMail = await createTestContext({ SEND_ACTIVATION_EMAIL: "true" });
    try {
      const res = await request(withMail.app)
        .post("/server/registration")
        .send(newUser({ firstName: "<b>Іван</b>" }));
      expect(res.status).toBe(200);
      expect(withMail.mailer.sent).toHaveLength(1);
      const mail = withMail.mailer.sent[0]!;
      expect(mail.to).toBe("ivan@example.test");
      expect(mail.html).toContain("https://site.test/server/activate/");
      expect(mail.html).not.toContain("<b>Іван</b>");
    } finally {
      await withMail.close();
    }
  });

  it("не падает, если письмо активации отправить не удалось", async () => {
    const withMail = await createTestContext({ SEND_ACTIVATION_EMAIL: "true" });
    withMail.mailer.fail = true;
    try {
      const res = await request(withMail.app).post("/server/registration").send(newUser());
      expect(res.status).toBe(200);
    } finally {
      await withMail.close();
    }
  });
});

describe("вход", () => {
  it("пускает с верным паролем, логин регистронезависим", async () => {
    await registerUser(ctx);
    const res = await request(ctx.app)
      .post("/server/login")
      .send({ login: "IVAN_K", password: "correct-horse-1" });
    expect(res.status).toBe(200);
    expect(res.body.user.login).toBe("ivan_k");
    expect(res.body.accessToken).toBeTruthy();
  });

  it("одинаково отвечает на неверный пароль и несуществующий логин", async () => {
    await registerUser(ctx);
    const wrongPassword = await request(ctx.app)
      .post("/server/login")
      .send({ login: "ivan_k", password: "wrong-password" });
    const unknownLogin = await request(ctx.app)
      .post("/server/login")
      .send({ login: "nobody", password: "whatever-123" });

    expect(wrongPassword.status).toBe(401);
    expect(unknownLogin.status).toBe(401);
    expect(wrongPassword.body.message).toBe(unknownLogin.body.message);
  });

  it("при повышении BCRYPT_COST обновляет хеш пользователя при входе", async () => {
    const strong = await createTestContext({ BCRYPT_COST: "6" });
    try {
      // хеш, созданный при меньшей стоимости (4), как после повышения настройки
      const weak = bcrypt.hashSync("some-password-1", 4);
      expect(weak).toMatch(/^\$2[aby]\$04\$/);
      await strong.db.query(
        `insert into users (login, email, first_name, last_name, password_hash)
         values ('early_user', 'early@example.test', 'Олег', 'Перший', $1)`,
        [weak],
      );

      const res = await request(strong.app)
        .post("/server/login")
        .send({ login: "early_user", password: "some-password-1" });
      expect(res.status).toBe(200);

      const { rows } = await strong.db.query(
        "select password_hash from users where login = 'early_user'",
      );
      expect(rows[0].password_hash).toMatch(/^\$2[aby]\$06\$/);

      // и после обновления хеша пароль по-прежнему подходит
      const again = await request(strong.app)
        .post("/server/login")
        .send({ login: "early_user", password: "some-password-1" });
      expect(again.status).toBe(200);
    } finally {
      await strong.close();
    }
  });

  it("ограничивает частоту попыток входа (429)", async () => {
    const limited = await createTestContext({ RATE_LIMIT_ENABLED: "true" });
    try {
      let last = 0;
      for (let i = 0; i < 21; i++) {
        const res = await request(limited.app)
          .post("/server/login")
          .send({ login: "nobody", password: "whatever-123" });
        last = res.status;
      }
      expect(last).toBe(429);
    } finally {
      await limited.close();
    }
  });
});

describe("refresh и logout", () => {
  it("по cookie выдаёт новую сессию", async () => {
    const user = await registerUser(ctx);
    const res = await user.agent.get("/server/refresh");
    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe(user.id);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.body.userInfo.email).toBe("ivan@example.test");
  });

  it("без cookie отвечает 401, а не 500", async () => {
    const res = await request(ctx.app).get("/server/refresh");
    expect(res.status).toBe(401);
  });

  it("с подделанной cookie отвечает 401 и сбрасывает её", async () => {
    const res = await request(ctx.app)
      .get("/server/refresh")
      .set("Cookie", "wts_rt=not-a-real-token");
    expect(res.status).toBe(401);
    expect((res.headers["set-cookie"] as unknown as string[])[0]).toMatch(/wts_rt=;/);
  });

  it("не принимает просроченную сессию", async () => {
    const user = await registerUser(ctx);
    await ctx.db.query("update refresh_tokens set expires_at = now() - interval '1 minute'");
    const res = await user.agent.get("/server/refresh");
    expect(res.status).toBe(401);
  });

  it("logout отзывает сессию на сервере, а не только стирает cookie", async () => {
    const reg = await request(ctx.app).post("/server/registration").send(newUser());
    const cookie = (reg.headers["set-cookie"] as unknown as string[])
      .map((c) => c.split(";")[0])
      .join("; ");

    const out = await request(ctx.app).post("/server/logout").set("Cookie", cookie);
    expect(out.status).toBe(200);
    const left = await ctx.db.query("select count(*)::int as n from refresh_tokens");
    expect(left.rows[0].n).toBe(0);

    // даже если украденную cookie отправить вручную — сессии уже нет
    const replay = await request(ctx.app).get("/server/refresh").set("Cookie", cookie);
    expect(replay.status).toBe(401);
  });

  it("logout без cookie не падает", async () => {
    const res = await request(ctx.app).post("/server/logout");
    expect(res.status).toBe(200);
  });

  it("несколько устройств: вход на втором не выкидывает первое", async () => {
    const first = await registerUser(ctx);
    const second = request.agent(ctx.app);
    await second.post("/server/login").send({ login: "ivan_k", password: "correct-horse-1" });

    expect((await first.agent.get("/server/refresh")).status).toBe(200);
    expect((await second.get("/server/refresh")).status).toBe(200);
  });
});

describe("access-токен", () => {
  const protectedCall = (token?: string) =>
    request(ctx.app)
      .post("/server/getBalance")
      .set(token ? bearer(token) : {})
      .send({});

  it("без токена — 401", async () => {
    expect((await protectedCall()).status).toBe(401);
  });

  it("принимает выданный токен", async () => {
    const user = await registerUser(ctx);
    expect((await protectedCall(user.accessToken)).status).toBe(200);
  });

  it("отклоняет токен с чужой подписью", async () => {
    const user = await registerUser(ctx);
    const forged = jwt.sign({ role: "admin" }, "another-secret-another-secret-12345", {
      subject: user.id,
    });
    expect((await protectedCall(forged)).status).toBe(401);
  });

  it("отклоняет токен с alg=none", async () => {
    const user = await registerUser(ctx);
    const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
    const payload = Buffer.from(
      JSON.stringify({ sub: user.id, role: "admin", exp: Math.floor(Date.now() / 1000) + 600 }),
    ).toString("base64url");
    expect((await protectedCall(`${header}.${payload}.`)).status).toBe(401);
  });

  it("отклоняет просроченный токен", async () => {
    const user = await registerUser(ctx);
    const expired = jwt.sign({ role: "user" }, baseEnv.JWT_ACCESS_SECRET, {
      subject: user.id,
      expiresIn: -10,
    });
    expect((await protectedCall(expired)).status).toBe(401);
  });

  it("отклоняет мусор вместо токена", async () => {
    expect((await protectedCall("garbage")).status).toBe(401);
  });
});

describe("активация почты", () => {
  it("по ссылке отмечает пользователя и редиректит на сайт", async () => {
    const user = await registerUser(ctx);
    const { rows } = await ctx.db.query(
      "select activation_link from users where id = $1",
      [user.id],
    );
    const res = await request(ctx.app).get(`/server/activate/${rows[0].activation_link}`);
    expect(res.status).toBe(302);
    expect(res.headers["location"]).toBe("https://site.test");
    const after = await ctx.db.query("select is_activated from users where id = $1", [user.id]);
    expect(after.rows[0].is_activated).toBe(true);
  });

  it("на неизвестную ссылку отвечает 404, на мусор — 400", async () => {
    expect(
      (await request(ctx.app).get("/server/activate/3f6c2a1e-8b1d-4c52-9a43-0d2f6f1e7a10")).status,
    ).toBe(404);
    expect((await request(ctx.app).get("/server/activate/not-a-uuid")).status).toBe(400);
  });
});

describe("Secure-cookie", () => {
  it("в production cookie помечается Secure", async () => {
    const prod = await createTestContext({ NODE_ENV: "production" });
    try {
      const res = await request(prod.app)
        .post("/server/registration")
        .set("X-Forwarded-Proto", "https")
        .send(newUser());
      const cookie = (res.headers["set-cookie"] as unknown as string[])[0];
      expect(cookie).toMatch(/Secure/i);
    } finally {
      await prod.close();
    }
  });
});

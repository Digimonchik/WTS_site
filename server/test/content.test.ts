import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  bearer,
  createTestContext,
  registerAdmin,
  registerUser,
  resetData,
  type TestContext,
} from "./helpers.js";

let ctx: TestContext;
let admin: Awaited<ReturnType<typeof registerAdmin>>;
let user: Awaited<ReturnType<typeof registerUser>>;

beforeAll(async () => {
  ctx = await createTestContext();
});
afterAll(() => ctx.close());
beforeEach(async () => {
  await resetData(ctx.db);
  admin = await registerAdmin(ctx);
  user = await registerUser(ctx, { login: "petro_b", email: "b@example.test" });
});

const put = (key: string, body: object, token = admin.accessToken) =>
  request(ctx.app).put(`/server/content/${key}`).set(bearer(token)).send(body);

describe("публичное чтение GET /content", () => {
  it("без переопределений отдаёт пустой объект", async () => {
    const res = await request(ctx.app).get("/server/content");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({});
  });

  it("отдаёт переопределения плоским объектом без авторизации", async () => {
    await put("home.hero.title", { value: "Знання для дії", section: "home" });
    await put("footer.note", { value: "Концепт редизайну" });

    const res = await request(ctx.app).get("/server/content");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      "home.hero.title": "Знання для дії",
      "footer.note": "Концепт редизайну",
    });
    expect(res.headers["cache-control"]).toBe("no-cache");
  });
});

describe("правка PUT /content/:key", () => {
  it("создаёт запись и возвращает её", async () => {
    const res = await put("home.hero.title", {
      value: "Знання для дії",
      section: "home",
      note: "Заголовок першого екрана",
    });
    expect(res.status).toBe(200);
    expect(res.body.entry).toMatchObject({
      key: "home.hero.title",
      value: "Знання для дії",
      section: "home",
      note: "Заголовок першого екрана",
    });
  });

  it("повторный вызов обновляет значение, а не дублирует", async () => {
    await put("home.hero.title", { value: "Перша версія" });
    await put("home.hero.title", { value: "Друга версія" });

    const { rows } = await ctx.db.query("select value from content where key = $1", [
      "home.hero.title",
    ]);
    expect(rows).toEqual([{ value: "Друга версія" }]);
  });

  it("принимает пустую строку — текст можно намеренно убрать", async () => {
    const res = await put("home.hero.badge", { value: "" });
    expect(res.status).toBe(200);
    expect(res.body.entry.value).toBe("");
  });

  it("без section кладёт в general", async () => {
    const res = await put("misc.label", { value: "Текст" });
    expect(res.body.entry.section).toBe("general");
  });

  it.each([
    ["заглавные буквы", "Home.Title"],
    ["кириллица", "головна.заголовок"],
    ["пробел", "home title"],
    ["точка в конце", "home.title."],
    ["двойная точка", "home..title"],
  ])("отклоняет некорректный ключ: %s", async (_name, key) => {
    const res = await put(encodeURIComponent(key), { value: "x" });
    expect(res.status).toBe(400);
  });

  it("отклоняет слишком длинное значение", async () => {
    const res = await put("home.long", { value: "а".repeat(20001) });
    expect(res.status).toBe(400);
  });

  it("отклоняет запрос без value", async () => {
    const res = await put("home.title", { section: "home" });
    expect(res.status).toBe(400);
  });
});

describe("пакетная правка POST /content/bulk", () => {
  it("сохраняет несколько записей за раз", async () => {
    const res = await request(ctx.app)
      .post("/server/content/bulk")
      .set(bearer(admin.accessToken))
      .send({
        items: [
          { key: "home.hero.title", value: "Заголовок", section: "home" },
          { key: "home.hero.lead", value: "Підзаголовок", section: "home" },
        ],
      });
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(2);

    const pub = await request(ctx.app).get("/server/content");
    expect(pub.body).toEqual({
      "home.hero.title": "Заголовок",
      "home.hero.lead": "Підзаголовок",
    });
  });

  it("при ошибке в одной записи не сохраняет ни одной", async () => {
    const res = await request(ctx.app)
      .post("/server/content/bulk")
      .set(bearer(admin.accessToken))
      .send({
        items: [
          { key: "home.ok", value: "Нормальний" },
          { key: "Погано", value: "Ключ з кирилицею" },
        ],
      });
    expect(res.status).toBe(400);

    const { rows } = await ctx.db.query("select count(*)::int as n from content");
    expect(rows[0].n).toBe(0);
  });

  it("отклоняет пустой список", async () => {
    const res = await request(ctx.app)
      .post("/server/content/bulk")
      .set(bearer(admin.accessToken))
      .send({ items: [] });
    expect(res.status).toBe(400);
  });
});

describe("сброс DELETE /content/:key", () => {
  it("удаляет переопределение — сайт вернётся к тексту из кода", async () => {
    await put("home.hero.title", { value: "Тимчасово" });

    const res = await request(ctx.app)
      .delete("/server/content/home.hero.title")
      .set(bearer(admin.accessToken));
    expect(res.status).toBe(204);

    const pub = await request(ctx.app).get("/server/content");
    expect(pub.body).toEqual({});
  });

  it("для несуществующего ключа — 404", async () => {
    const res = await request(ctx.app)
      .delete("/server/content/nothing.here")
      .set(bearer(admin.accessToken));
    expect(res.status).toBe(404);
  });
});

describe("список для админки GET /content/entries", () => {
  it("отдаёт записи с метаданными, отсортированные по разделу и ключу", async () => {
    await put("home.b", { value: "2", section: "home" });
    await put("footer.a", { value: "1", section: "footer" });
    await put("home.a", { value: "3", section: "home", note: "Підказка" });

    const res = await request(ctx.app)
      .get("/server/content/entries")
      .set(bearer(admin.accessToken));
    expect(res.status).toBe(200);
    expect(res.body.items.map((e: { key: string }) => e.key)).toEqual([
      "footer.a",
      "home.a",
      "home.b",
    ]);
    expect(res.body.items[1]).toMatchObject({ note: "Підказка", section: "home" });
    expect(res.body.items[0].updatedAt).toBeTruthy();
  });
});

describe("доступ только для админа", () => {
  const calls: Array<[string, (token?: string) => request.Test]> = [
    ["GET /content/entries", (t) => withAuth(request(ctx.app).get("/server/content/entries"), t)],
    ["PUT /content/:key", (t) => withAuth(request(ctx.app).put("/server/content/a.b").send({ value: "x" }), t)],
    ["POST /content/bulk", (t) => withAuth(request(ctx.app).post("/server/content/bulk").send({ items: [{ key: "a.b", value: "x" }] }), t)],
    ["DELETE /content/:key", (t) => withAuth(request(ctx.app).delete("/server/content/a.b"), t)],
  ];

  const withAuth = (req: request.Test, token?: string) => (token ? req.set(bearer(token)) : req);

  it.each(calls)("%s: без токена — 401", async (_n, call) => {
    expect((await call()).status).toBe(401);
  });

  it.each(calls)("%s: обычному пользователю — 403", async (_n, call) => {
    expect((await call(user.accessToken)).status).toBe(403);
  });
});

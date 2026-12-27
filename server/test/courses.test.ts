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

const course = (over: Record<string, unknown> = {}) => ({
  title: "Особливості кухонь народів світу",
  kind: "Підвищення кваліфікації",
  category: "Кухні світу",
  tone: "two",
  icon: "globe",
  description: "Практичний курс для кухарів",
  schedule: "07–18 вересня 2026",
  format: "Онлайн",
  price: "4 500 грн",
  programUrl: "https://w-ts.com.ua/program.pdf",
  isPublished: true,
  sortOrder: 1,
  ...over,
});

const create = (body: object, token = admin.accessToken) =>
  request(ctx.app).post("/server/courses").set(bearer(token)).send(body);

describe("публичный список GET /courses", () => {
  it("пустой, пока курсов нет", async () => {
    const res = await request(ctx.app).get("/server/courses");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [] });
    expect(res.headers["cache-control"]).toBe("no-cache");
  });

  it("отдаёт только опубликованные курсы по порядку и без служебных полей", async () => {
    await create(course({ title: "Другий", sortOrder: 2 }));
    await create(course({ title: "Чернетка", isPublished: false, sortOrder: 0 }));
    await create(course({ title: "Перший", sortOrder: 1 }));

    const res = await request(ctx.app).get("/server/courses");
    expect(res.status).toBe(200);
    expect(res.body.items.map((c: { title: string }) => c.title)).toEqual(["Перший", "Другий"]);
    expect(res.body.items[0]).not.toHaveProperty("isPublished");
    expect(res.body.items[0]).not.toHaveProperty("sortOrder");
    expect(res.body.items[0]).toMatchObject({ category: "Кухні світу", tone: "two", icon: "globe" });
  });
});

describe("публичная страница курса GET /courses/:id", () => {
  it("отдаёт опубликованный курс без служебных полей", async () => {
    const created = await create(course());
    const res = await request(ctx.app).get(`/server/courses/${created.body.course.id}`);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: created.body.course.id, title: "Особливості кухонь народів світу", price: "4 500 грн" });
    expect(res.body).not.toHaveProperty("isPublished");
  });

  it("черновик и несуществующий курс — 404, мусор вместо id — 400", async () => {
    const draft = await create(course({ isPublished: false }));
    expect((await request(ctx.app).get(`/server/courses/${draft.body.course.id}`)).status).toBe(404);
    expect((await request(ctx.app).get("/server/courses/999999")).status).toBe(404);
    expect((await request(ctx.app).get("/server/courses/abc")).status).toBe(400);
  });

  it("не перекрывает список для админа /courses/all", async () => {
    const res = await request(ctx.app).get("/server/courses/all").set(bearer(admin.accessToken));
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("items");
  });
});

describe("администрирование курсов", () => {
  it("создаёт курс и возвращает его", async () => {
    const res = await create(course());
    expect(res.status).toBe(201);
    expect(res.body.course).toMatchObject({ id: 1, title: "Особливості кухонь народів світу", isPublished: true });
  });

  it("подставляет значения по умолчанию для необязательных полей", async () => {
    const res = await create({
      title: "Новий курс",
      kind: "Семінар",
      category: "Сервіс",
      tone: "three",
      icon: "people",
    });
    expect(res.status).toBe(201);
    expect(res.body.course).toMatchObject({
      description: "",
      schedule: "",
      format: "",
      price: "",
      programUrl: "",
      isPublished: false,
      sortOrder: 0,
    });
  });

  it("отклоняет неверные данные с понятными ошибками", async () => {
    const res = await create(course({ title: " ", tone: "red", icon: "rocket", programUrl: "ftp://x" }));
    expect(res.status).toBe(400);
    const paths = res.body.errors.map((e: { path: string }) => e.path);
    expect(paths).toEqual(expect.arrayContaining(["title", "tone", "icon", "programUrl"]));
  });

  it("принимает ссылку на программу внутри сайта", async () => {
    const res = await create(course({ programUrl: "/programs" }));
    expect(res.status).toBe(201);
    expect(res.body.course.programUrl).toBe("/programs");
  });

  it("список для админа содержит и черновики", async () => {
    await create(course({ isPublished: false }));
    const res = await request(ctx.app).get("/server/courses/all").set(bearer(admin.accessToken));
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0]).toMatchObject({ isPublished: false });
  });

  it("обновляет курс", async () => {
    const { body } = await create(course());
    const res = await request(ctx.app)
      .put(`/server/courses/${body.course.id}`)
      .set(bearer(admin.accessToken))
      .send(course({ title: "Оновлена назва", isPublished: false }));
    expect(res.status).toBe(200);
    expect(res.body.course).toMatchObject({ title: "Оновлена назва", isPublished: false });

    const pub = await request(ctx.app).get("/server/courses");
    expect(pub.body.items).toEqual([]);
  });

  it("404 при обновлении и удалении несуществующего курса", async () => {
    const put = await request(ctx.app).put("/server/courses/999").set(bearer(admin.accessToken)).send(course());
    expect(put.status).toBe(404);
    const del = await request(ctx.app).delete("/server/courses/999").set(bearer(admin.accessToken));
    expect(del.status).toBe(404);
  });

  it("удаляет курс", async () => {
    const { body } = await create(course());
    const res = await request(ctx.app).delete(`/server/courses/${body.course.id}`).set(bearer(admin.accessToken));
    expect(res.status).toBe(200);
    const all = await request(ctx.app).get("/server/courses/all").set(bearer(admin.accessToken));
    expect(all.body.items).toEqual([]);
  });

  it("без входа — 401, обычный пользователь — 403", async () => {
    expect((await request(ctx.app).post("/server/courses").send(course())).status).toBe(401);
    expect((await create(course(), user.accessToken)).status).toBe(403);
    expect((await request(ctx.app).get("/server/courses/all").set(bearer(user.accessToken))).status).toBe(403);
    expect((await request(ctx.app).delete("/server/courses/1").set(bearer(user.accessToken))).status).toBe(403);
  });
});

import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  bearer,
  createTestContext,
  makeAdmin,
  registerAdmin,
  registerUser,
  resetData,
  type TestContext,
} from "./helpers.js";

let ctx: TestContext;
beforeAll(async () => {
  ctx = await createTestContext();
});
afterAll(() => ctx.close());
beforeEach(() => resetData(ctx.db));

describe("POST /getBalance", () => {
  it("требует авторизации", async () => {
    expect((await request(ctx.app).post("/server/getBalance").send({})).status).toBe(401);
  });

  it("возвращает число — собственный баланс", async () => {
    const user = await registerUser(ctx);
    const res = await request(ctx.app)
      .post("/server/getBalance")
      .set(bearer(user.accessToken))
      .send({ id: user.id });
    expect(res.status).toBe(200);
    expect(res.body).toBe(0);
  });

  it("не отдаёт баланс чужого пользователя", async () => {
    const a = await registerUser(ctx);
    const b = await registerUser(ctx, { login: "petro_b", email: "b@example.test" });
    const res = await request(ctx.app)
      .post("/server/getBalance")
      .set(bearer(a.accessToken))
      .send({ id: b.id });
    expect(res.status).toBe(403);
  });
});

describe("POST /updateBalance", () => {
  it("закрыт для обычного пользователя — нельзя начислить себе баланс", async () => {
    const user = await registerUser(ctx);
    const res = await request(ctx.app)
      .post("/server/updateBalance")
      .set(bearer(user.accessToken))
      .send({ id: user.id, balance: 1000000 });
    expect(res.status).toBe(403);

    const { rows } = await ctx.db.query("select balance from users where id = $1", [user.id]);
    expect(Number(rows[0].balance)).toBe(0);
  });

  it("без токена — 401", async () => {
    const res = await request(ctx.app)
      .post("/server/updateBalance")
      .send({ id: "3f6c2a1e-8b1d-4c52-9a43-0d2f6f1e7a10", balance: 5 });
    expect(res.status).toBe(401);
  });

  it("админ меняет баланс пользователя, пользователь его видит", async () => {
    const user = await registerUser(ctx);
    const admin = await registerAdmin(ctx);

    const res = await request(ctx.app)
      .post("/server/updateBalance")
      .set(bearer(admin.accessToken))
      .send({ id: user.id, balance: "250.5" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ balance: 250.5 });

    const seen = await request(ctx.app)
      .post("/server/getBalance")
      .set(bearer(user.accessToken))
      .send({ id: user.id });
    expect(seen.body).toBe(250.5);

    // и баланс приходит в сессии при входе
    const session = await user.agent.get("/server/refresh");
    expect(session.body.info.balance).toBe(250.5);
  });

  it.each([
    ["отрицательный", -1],
    ["не число", "много"],
    ["слишком большой", 1e12],
  ])("отклоняет баланс: %s", async (_name, balance) => {
    const user = await registerUser(ctx);
    const admin = await registerAdmin(ctx);
    const res = await request(ctx.app)
      .post("/server/updateBalance")
      .set(bearer(admin.accessToken))
      .send({ id: user.id, balance });
    expect(res.status).toBe(400);
  });

  it("неизвестный пользователь — 404", async () => {
    const admin = await registerAdmin(ctx);
    const res = await request(ctx.app)
      .post("/server/updateBalance")
      .set(bearer(admin.accessToken))
      .send({ id: "3f6c2a1e-8b1d-4c52-9a43-0d2f6f1e7a10", balance: 5 });
    expect(res.status).toBe(404);
  });

  it("разжалованный админ теряет права сразу, даже со старым токеном", async () => {
    const admin = await registerAdmin(ctx);
    const user = await registerUser(ctx, { login: "petro_b", email: "b@example.test" });

    await ctx.db.query("update users set role = 'user' where id = $1", [admin.id]);
    const res = await request(ctx.app)
      .post("/server/updateBalance")
      .set(bearer(admin.accessToken))
      .send({ id: user.id, balance: 10 });
    expect(res.status).toBe(403);
  });
});

describe("POST /createSertificate", () => {
  it("требует авторизации", async () => {
    const res = await request(ctx.app)
      .post("/server/createSertificate")
      .send({ data: { testName: "Тест" } });
    expect(res.status).toBe(401);
  });

  it("записывает пройденный тест; имя владельца берёт из профиля", async () => {
    const user = await registerUser(ctx);
    const res = await request(ctx.app)
      .post("/server/createSertificate")
      .set(bearer(user.accessToken))
      .send({ id: user.id, data: { testName: "Основи", bearer: "Підроблене Імʼя" } });

    expect(res.status).toBe(200);
    expect(res.body.testsDone).toEqual([{ bearer: "Коваленко Іван", testName: "Основи" }]);

    // сертификат виден в кабинете после повторного входа
    const session = await user.agent.get("/server/refresh");
    expect(session.body.info.testsDone).toEqual([{ bearer: "Коваленко Іван", testName: "Основи" }]);
  });

  it("нельзя записать тест другому пользователю", async () => {
    const a = await registerUser(ctx);
    const b = await registerUser(ctx, { login: "petro_b", email: "b@example.test" });
    const res = await request(ctx.app)
      .post("/server/createSertificate")
      .set(bearer(a.accessToken))
      .send({ id: b.id, data: { testName: "Основи" } });
    expect(res.status).toBe(403);

    const { rows } = await ctx.db.query("select count(*)::int as n from tests_done");
    expect(rows[0].n).toBe(0);
  });

  it("отклоняет пустое название теста", async () => {
    const user = await registerUser(ctx);
    const res = await request(ctx.app)
      .post("/server/createSertificate")
      .set(bearer(user.accessToken))
      .send({ data: { testName: "   " } });
    expect(res.status).toBe(400);
  });

  it("админ не получает лишних прав на чужие записи через этот маршрут", async () => {
    const admin = await registerAdmin(ctx);
    const user = await registerUser(ctx, { login: "petro_b", email: "b@example.test" });
    await makeAdmin(ctx, admin.id);
    const res = await request(ctx.app)
      .post("/server/createSertificate")
      .set(bearer(admin.accessToken))
      .send({ id: user.id, data: { testName: "Основи" } });
    expect(res.status).toBe(403);
  });
});

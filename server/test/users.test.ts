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

describe("баланс", () => {
  it("запросы баланса удалены", async () => {
    const admin = await registerAdmin(ctx);
    const user = await registerUser(ctx, { login: "petro_b", email: "b@example.test" });
    expect((await request(ctx.app).post("/server/getBalance").set(bearer(user.accessToken)).send({})).status).toBe(404);
    expect(
      (await request(ctx.app).post("/server/updateBalance").set(bearer(admin.accessToken)).send({ id: user.id, balance: 10 }))
        .status,
    ).toBe(404);
  });
});

describe("POST /createSertificate", () => {
  it("удалён: нельзя записать себе сертификат без теста", async () => {
    const user = await registerUser(ctx);
    const res = await request(ctx.app)
      .post("/server/createSertificate")
      .set(bearer(user.accessToken))
      .send({ data: { testName: "Основи" } });
    expect(res.status).toBe(404);

    const { rows } = await ctx.db.query("select count(*)::int as n from tests_done");
    expect(rows[0].n).toBe(0);
  });
});

describe("PUT /profile", () => {
  const profile = (over: Record<string, unknown> = {}) => ({
    lastName: "Коваль",
    firstName: "Олена",
    patronymic: "Олександрівна",
    email: "Olena@Example.test",
    phone: "+380 67 123 45 67",
    ...over,
  });

  it("требует авторизации", async () => {
    expect((await request(ctx.app).put("/server/profile").send(profile())).status).toBe(401);
  });

  it("сохраняет данные и возвращает обновлённый профиль", async () => {
    const user = await registerUser(ctx);
    const res = await request(ctx.app)
      .put("/server/profile")
      .set(bearer(user.accessToken))
      .send(profile());
    expect(res.status).toBe(200);
    expect(res.body.userInfo).toMatchObject({
      lastName: "Коваль",
      firstName: "Олена",
      patronymic: "Олександрівна",
      email: "olena@example.test",
      phone: "+380 67 123 45 67",
      login: "ivan_k",
    });

    const { rows } = await ctx.db.query("select email, phone, role from users where id = $1", [user.id]);
    expect(rows[0]).toEqual({ email: "olena@example.test", phone: "+380 67 123 45 67", role: "user" });
  });

  it("не даёт сменить роль или логин через профиль", async () => {
    const user = await registerUser(ctx);
    await request(ctx.app)
      .put("/server/profile")
      .set(bearer(user.accessToken))
      .send(profile({ role: "admin", login: "hacker", id: "00000000-0000-0000-0000-000000000000" }));
    const { rows } = await ctx.db.query("select login, role from users where id = $1", [user.id]);
    expect(rows[0]).toEqual({ login: "ivan_k", role: "user" });
  });

  it("телефон и по батькові необязательны", async () => {
    const user = await registerUser(ctx);
    const res = await request(ctx.app)
      .put("/server/profile")
      .set(bearer(user.accessToken))
      .send(profile({ phone: "", patronymic: "" }));
    expect(res.status).toBe(200);
    expect(res.body.userInfo.phone).toBe("");
  });

  it("отклоняет некорректную почту, телефон и пустое имя", async () => {
    const user = await registerUser(ctx);
    for (const over of [{ email: "olena@" }, { phone: "abc" }, { firstName: "  " }]) {
      const res = await request(ctx.app)
        .put("/server/profile")
        .set(bearer(user.accessToken))
        .send(profile(over));
      expect(res.status).toBe(400);
    }
  });

  it("не даёт занять чужую почту", async () => {
    const user = await registerUser(ctx);
    await registerUser(ctx, { login: "petro_b", email: "b@example.test" });
    const res = await request(ctx.app)
      .put("/server/profile")
      .set(bearer(user.accessToken))
      .send(profile({ email: "B@example.test" }));
    expect(res.status).toBe(409);
  });

  it("свою почту можно оставить прежней", async () => {
    const user = await registerUser(ctx);
    const res = await request(ctx.app)
      .put("/server/profile")
      .set(bearer(user.accessToken))
      .send(profile({ email: "ivan@example.test" }));
    expect(res.status).toBe(200);
  });
});

describe("testsDone", () => {
  it("содержит дату выдачи", async () => {
    const user = await registerUser(ctx);
    await ctx.db.query(
      "insert into tests_done (user_id, test_name, bearer) values ($1, 'Основи', 'Коваленко Іван')",
      [user.id],
    );
    const session = await user.agent.get("/server/refresh");
    expect(session.body.info.testsDone).toMatchObject([{ bearer: "Коваленко Іван", testName: "Основи" }]);
    expect(Number.isNaN(Date.parse(session.body.info.testsDone[0].issuedAt))).toBe(false);
  });
});
